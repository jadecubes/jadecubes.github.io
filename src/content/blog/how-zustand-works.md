---
title: 'How Zustand Works'
description: 'How Zustand connects a store to React through useSyncExternalStore, with a small purchase example that traces a click to the components that render again.'
pubDate: 2025-06-21
updatedDate: 2026-11-30
socialImage: '../../assets/zustand/redux-data-flow.png'
---

## Summary

React developers often keep shared state outside components, in a library like Redux. Zustand keeps the store but drops action objects, reducers, and dispatch, so component code stays short. The diagram below shows the Redux data flow that Zustand shortens. This article explains how Zustand connects a store to React, then builds a small purchase example around a service hook. The most useful part is tracing what happens between clicking a button and React deciding which components render again.

![Redux data flow: an event handler in the UI dispatches an action to the store, the reducer in the store computes a new state, and the UI updates from that state](../../assets/zustand/redux-data-flow.png)

*The Redux data flow. Source: the [Redux documentation](https://redux.js.org/tutorials/fundamentals/part-2-concepts-data-flow#redux-application-data-flow), which shows it animated.*

## Prerequisite Knowledge

**Reactivity.** When a reactive value changes, everything that depends on it updates automatically. In React, `useState` is the simplest example:

```tsx
import { useState } from 'react'

export function Counter() {
  // When count changes via setCount, React re-renders this component.
  const [count, setCount] = useState(0)

  return (
    <div>
      <p>Count: {count}</p>
      <p>Double: {count * 2}</p>
      <button onClick={() => setCount(count + 1)}>Increment</button>
    </div>
  )
}
```

**useSyncExternalStore.** A React hook that lets a component subscribe to a store outside React. React reads the store's current value (its snapshot) and re-renders the component when that value changes. See the [React documentation](https://react.dev/reference/react/useSyncExternalStore).

**Rehydrate.** Restoring a store's state from persistent storage, such as `localStorage`, when the app loads or when you ask it to.

**Slice.** The part of the store's state that one component cares about.

**Selector.** A function that picks a slice out of the full state.

## The Core Ideas

Zustand [describes itself](https://github.com/pmndrs/zustand#readme) as "a small, fast and scalable bearbones state-management solution using simplified flux principles." To me, it comes down to four ideas:

1. A store holds state outside React, as a plain JavaScript object. It can optionally be saved to `localStorage` with the `persist` middleware.
2. Components subscribe to the store through React's `useSyncExternalStore`, read the current value, and re-render when it changes.
3. Calling the store's `setState` updates the store and notifies subscribed components, which re-render only if the slice they selected has changed.
4. Compared with Redux, Zustand keeps the store but drops action objects, reducers, and dispatch.

```mermaid
flowchart TB
  accTitle: How Zustand connects a store to React
  accDescr: A component that writes calls setState on the Zustand store. The store saves to and loads from localStorage through persist, and calls its listeners. React's useSyncExternalStore re-renders a component that reads only if its selected slice changed.
  writer["Component that writes"]
  subgraph zustand["Zustand store"]
    state["state and listeners"]
  end
  storage[("localStorage")]
  react["React: useSyncExternalStore"]
  reader["Component that reads"]

  writer -- "setState" --> state
  state <-- "persist saves, rehydrate loads" --> storage
  state -- "calls listeners" --> react
  react -- "re-renders if the selected slice changed" --> reader
  reader -. "subscribes with a selector" .-> react
```

*How the pieces connect. The state stays in the store; React only subscribes to it.*

### The Store

This is a simplified excerpt of Zustand's store implementation (v5.1). The store is a closure holding the state and a set of listeners:

```js
const createStoreImpl = (createState) => {
  let state
  const listeners = new Set()

  const setState = (partial, replace) => {
    const nextState =
      typeof partial === 'function' ? partial(state) : partial
    if (!Object.is(nextState, state)) {
      const previousState = state
      // Merge into the top level, unless replace is true or the new state is not an object
      state = (replace ?? (typeof nextState !== 'object' || nextState === null))
        ? nextState
        : Object.assign({}, state, nextState)
      listeners.forEach((listener) => listener(state, previousState))
    }
  }

  const getState = () => state
  const getInitialState = () => initialState

  // In a React app, most listeners come from useSyncExternalStore in subscribed components
  const subscribe = (listener) => {
    listeners.add(listener)
    return () => listeners.delete(listener)
  }

  const api = { setState, getState, getInitialState, subscribe }
  const initialState = (state = createState(setState, getState, api))
  return api
}
```

Two details matter later: `setState` merges a partial update into the top level of the state, and it calls every listener after each change.

### Connecting the Store to React

`create` wraps the store in a hook. When a component calls that hook with a selector, `useStore` passes the store's `subscribe` to `useSyncExternalStore`, so React can subscribe the component to store changes. This excerpt is also simplified:

```js
export function useStore(api, selector = identity) {
  const slice = React.useSyncExternalStore(
    api.subscribe,
    () => selector(api.getState()),
    // Used instead of the line above during server rendering and hydration
    () => selector(api.getInitialState()),
  )
  return slice
}

const createImpl = (createState) => {
  const api = createStore(createState)
  // The selector is optional; without one, the hook returns the whole state
  const useBoundStore = (selector) => useStore(api, selector)
  Object.assign(useBoundStore, api)
  return useBoundStore
}
```

Because `Object.assign` copies the store API onto the hook, you can also call `useBoundStore.setState(...)` and `useBoundStore.getState()` outside components. The example below relies on this to write to the store without subscribing to it.

## A Sample Requirement

Several components need to share each user's purchase:

```ts
interface Purchase {
  total: number
  date: string
  tax: number
}
```

The same user may have the app open in several tabs. When they return to a tab, it should show the latest saved purchase. To do that, we listen for two events, [`visibilitychange`](https://developer.mozilla.org/en-US/docs/Web/API/Document/visibilitychange_event) and [`focus`](https://developer.mozilla.org/en-US/docs/Web/API/Window/focus_event), and reload the saved state when either fires.

If you need a tab to update while it stays in view and another tab writes, listen for the [`storage` event](https://developer.mozilla.org/en-US/docs/Web/API/Window/storage_event) instead. It fires in other tabs of the same origin when `localStorage` changes; the tab that wrote already has the update in memory.

## Building It

The code separates reading from writing. Components that display data subscribe through a selector. Components that only change data call named actions from a service hook, which subscribes to nothing.

**`purchaseStore.ts`**: the store, one read hook, and one write function.

```ts
import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import { useShallow } from 'zustand/react/shallow'

export interface Purchase {
  total: number
  date: string
  tax: number
}

export const defaultPurchase: Purchase = { total: 0, date: '', tax: 0 }

// Purchases keyed by user ID
type PurchaseStore = Record<string, Purchase>

export const PURCHASE_STORAGE_KEY = 'purchaseStorage'

// create<T>() returns a function, so that the middleware's types can be inferred
export const usePurchaseStoreBase = create<PurchaseStore>()(
  persist(() => ({}), {
    name: PURCHASE_STORAGE_KEY,
    storage: createJSONStorage(() => localStorage),
  }),
)

/** Read: subscribe to only the slice a component needs. */
export function usePurchaseSelector<U>(
  userId: string,
  selector: (purchase: Purchase) => U,
): U {
  return usePurchaseStoreBase(
    useShallow((state) => selector(state[userId] ?? defaultPurchase)),
  )
}

/** Write: update one user's purchase without subscribing to it. */
export function updatePurchase(
  userId: string,
  update: (purchase: Purchase) => Purchase,
): void {
  // Zustand merges the top level, so returning only this user's entry is enough
  usePurchaseStoreBase.setState((state) => ({
    [userId]: update(state[userId] ?? defaultPurchase),
  }))
}
```

`useShallow` is required when a selector returns a new object, like `{ total, tax }`. In Zustand 5, a selector that returns a new object on every call makes React throw "Maximum update depth exceeded", because every snapshot looks different from the last one. `useShallow` returns the previous object while its fields are shallowly equal. That avoids the loop, and the component re-renders only when a field actually changes.

**`usePurchaseSync.ts`**: reloads saved state when the tab comes back, registered once.

```ts
import { useEffect } from 'react'
import { usePurchaseStoreBase } from './purchaseStore'

/** Call once near the app root. */
export function usePurchaseSync(): void {
  useEffect(() => {
    const rehydrate = () => {
      void usePurchaseStoreBase.persist.rehydrate()
    }
    const handleVisibility = () => {
      if (document.visibilityState === 'visible') rehydrate()
    }

    window.addEventListener('focus', rehydrate)
    document.addEventListener('visibilitychange', handleVisibility)
    return () => {
      window.removeEventListener('focus', rehydrate)
      document.removeEventListener('visibilitychange', handleVisibility)
    }
  }, [])
}
```

This is a minimal approach. It only helps when the user returns to a tab, and it never removes data that another tab deleted. For full multi-tab sync, use the `storage` event.

**`usePurchaseService.ts`**: named actions for one user's purchase.

```ts
import { useMemo } from 'react'
import { defaultPurchase, updatePurchase } from './purchaseStore'

export interface PurchaseService {
  setTotal: (total: number) => void
  setTax: (tax: number) => void
  setDate: (date: string) => void
  reset: () => void
}

export function usePurchaseService(userId: string): PurchaseService {
  // Actions only; this hook subscribes to nothing, so callers never re-render
  // because the purchase changed. useMemo keeps the functions stable.
  return useMemo<PurchaseService>(
    () => ({
      setTotal: (total) => updatePurchase(userId, (p) => ({ ...p, total })),
      setTax: (tax) => updatePurchase(userId, (p) => ({ ...p, tax })),
      setDate: (date) => updatePurchase(userId, (p) => ({ ...p, date })),
      reset: () => updatePurchase(userId, () => defaultPurchase),
    }),
    [userId],
  )
}
```

**`PurchaseEditor.tsx`**: expresses intent through the service.

```tsx
import { usePurchaseService } from './usePurchaseService'

export function PurchaseEditor({ userId }: { userId: string }) {
  const { setTotal, setTax, setDate } = usePurchaseService(userId)

  return (
    <div>
      <h4>Update Purchase</h4>
      <button onClick={() => setTotal(88.88)}>Set Total = 88.88</button>
      <button onClick={() => setTax(5.5)}>Set Tax = 5.5</button>
      <button onClick={() => setDate(new Date().toISOString())}>Set Date = now</button>
    </div>
  )
}
```

**`PurchaseSummary.tsx`**: chooses what to display.

```tsx
import { usePurchaseSelector } from './purchaseStore'

export function PurchaseSummary({ userId }: { userId: string }) {
  const { total, tax, date } = usePurchaseSelector(userId, (p) => ({
    total: p.total,
    tax: p.tax,
    date: p.date,
  }))

  return (
    <div>
      <h4>Purchase Summary</h4>
      <p>Total: ${total.toFixed(2)}</p>
      <p>Tax: ${tax.toFixed(2)}</p>
      <p>Date: {date || '-'}</p>
    </div>
  )
}
```

**`PurchaseTotal.tsx`**: selects one field only.

```tsx
import { usePurchaseSelector } from './purchaseStore'

export function PurchaseTotal({ userId }: { userId: string }) {
  const total = usePurchaseSelector(userId, (p) => p.total)
  return <p>Total: ${total.toFixed(2)}</p>
}
```

**`App.tsx`**: wiring it together.

```tsx
import { usePurchaseSync } from './usePurchaseSync'
import { PurchaseEditor } from './PurchaseEditor'
import { PurchaseSummary } from './PurchaseSummary'
import { PurchaseTotal } from './PurchaseTotal'

export function App() {
  usePurchaseSync()
  const userId = 'user-1'

  return (
    <>
      <PurchaseSummary userId={userId} />
      <PurchaseTotal userId={userId} />
      <PurchaseEditor userId={userId} />
    </>
  )
}
```

## What Happens When You Click "Set Tax"

This is where the pieces come together. When the user clicks **Set Tax = 5.5**:

1. `PurchaseEditor` calls `setTax(5.5)`, which calls `updatePurchase`, which calls `usePurchaseStoreBase.setState`.
2. The store merges the new purchase into its state and calls every listener. Each listener came from `useSyncExternalStore` in a subscribed component, here `PurchaseSummary` and `PurchaseTotal`.
3. Inside each listener, React runs that component's selector against the new state and compares the result with the previous one.
   - `PurchaseSummary` selected `tax`, which changed, so React schedules a re-render.
   - `PurchaseTotal` selected only `total`, which did not change, so React does nothing.
4. Still inside `setState`, after the listeners have been called, the `persist` middleware saves the new state to `localStorage`.
5. After the click handler returns, React re-renders `PurchaseSummary`, and only that component. `PurchaseEditor` never subscribed, so the store never notified it.

That is the payoff of selectors and of separating reads from writes: each component pays only for the data it actually uses.

## Conclusion

Zustand's core is small: a closure with state, a set of listeners, and a hook built on `useSyncExternalStore`. That simplicity is what makes it easy to reason about. Wrap writes in a service hook so components express intent, read through narrow selectors so components re-render only when their data changes, and the store stays out of the way.

The code in this article was tested with Zustand 5.1 and React 19.
