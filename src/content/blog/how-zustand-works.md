---
title: 'How Zustand Works'
description: 'How Zustand connects a store to React through useSyncExternalStore, with a small purchase example that traces a click to the components that render again.'
pubDate: 2025-06-21
socialImage: '../../assets/zustand/zustand-overview.png'
---

## Summary

React developers often keep shared state outside components, in a library like Redux. Zustand keeps the store but drops actions, reducers, and dispatch, so component code stays short. This article explains how Zustand connects a store to React, then builds a small purchase example around a service hook. The most useful part is tracing what happens between clicking a button and React deciding which components render again.

![Animated diagram of the Redux data flow: a click in the UI dispatches an action, the reducer in the store computes a new state, and the UI updates from that state](/images/zustand/redux-data-flow.gif)

*Retrieved from the [Redux documentation](https://redux.js.org/tutorials/fundamentals/part-2-concepts-data-flow#redux-application-data-flow)*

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

## How Zustand Works

Zustand describes itself as "a small, fast and scalable bearbones state-management solution using simplified flux principles." To me, it comes down to four ideas:

1. A store holds state outside React, as a plain JavaScript object. It can optionally be saved to `localStorage` with the `persist` middleware.
2. Components subscribe to the store through React's `useSyncExternalStore`, read the current value, and re-render when it changes.
3. Calling the store's `setState` updates the store and notifies subscribed components, which re-render only if the slice they selected has changed.
4. Compared with Redux, Zustand keeps the store but drops actions, reducers, and dispatch.

![Diagram titled "Zustand Initialization" with four steps. 1: a service calls createStore, injecting the physical storage, and receives setState, getState, getInitialState and subscribe. 2: the service calls useBoundStore with a selector to create React states. 3: Zustand calls useSyncExternalStore, which allocates the state in React's fiber tree. 4: React creates reactivity for the view components.](../../assets/zustand/zustand-overview.png)

### The store

This is a simplified excerpt of Zustand's store implementation (v5). The store is a closure holding the state and a set of listeners:

```js
const createStoreImpl = (createState) => {
  let state
  const listeners = new Set()

  const setState = (partial, replace) => {
    const nextState =
      typeof partial === 'function' ? partial(state) : partial
    if (!Object.is(nextState, state)) {
      const previousState = state
      // Merge into the top level unless replace is true
      state = replace ?? (typeof nextState !== 'object' || nextState === null)
        ? nextState
        : Object.assign({}, state, nextState)
      listeners.forEach((listener) => listener(state, previousState))
    }
  }

  const getState = () => state
  const getInitialState = () => initialState

  // Each listener comes from useSyncExternalStore in a subscribed component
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

### Connecting the store to React

`create` wraps the store in a hook. When a component calls that hook with a selector, `useStore` passes the store's `subscribe` to `useSyncExternalStore`, so React can subscribe the component to store changes:

```js
export function useStore(api, selector = identity) {
  const slice = React.useSyncExternalStore(
    api.subscribe,
    () => selector(api.getState()),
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

Because `Object.assign` copies the store API onto the hook, you can also call `useBoundStore.setState(...)` and `useBoundStore.getState()` outside components. The example below relies on this to write without subscribing.

## A Sample Requirement

Several components need to share each user's purchase:

```ts
interface Purchase {
  total: number
  date: string
  tax: number
}
```

Now the user wants to synchronize the latest changes to the currently focused tab page. The later code demonstrates how to achieve this. To synchronize the latest changes in the currently focused tab page, we register two events: [`visibilitychange`](https://developer.mozilla.org/en-US/docs/Web/API/Document/visibilitychange_event) and [`focus`](https://developer.mozilla.org/en-US/docs/Web/API/Window/focus_event).

If you need a tab to update while it stays open as another tab writes, listen for the [`storage` event](https://developer.mozilla.org/en-US/docs/Web/API/Window/storage_event) instead. It fires in other tabs of the same origin when `localStorage` changes; the tab that wrote already has the update in memory.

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

`useShallow` matters when a selector returns a new object, like `{ total, tax }`: it compares the fields instead of the object identity, so the component re-renders only when a field actually changes.

**`usePurchaseSync.ts`**: reloads saved state on focus, registered once.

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
      <h4>Purchase Snapshot</h4>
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

## What Happens When You Click Set Tax

This is where the pieces come together. When the user clicks **Set Tax = 5.5**:

1. `PurchaseEditor` calls `setTax(5.5)`, which calls `updatePurchase`, which calls `usePurchaseStoreBase.setState`.
2. The store merges the new purchase into its state and calls every listener. Each listener came from `useSyncExternalStore` in a subscribed component, here `PurchaseSummary` and `PurchaseTotal`.
3. After the listeners have been called, the `persist` middleware saves the new state to `localStorage`.
4. For each subscribed component, React runs that component's selector against the new state and compares the result with the previous one.
   - `PurchaseSummary` selected `tax`, which changed, so it re-renders.
   - `PurchaseTotal` selected only `total`, which did not change, so React skips it.
   - `PurchaseEditor` never subscribed, so the store does not even notify it.

That is the payoff of selectors and of separating reads from writes: each component pays only for the data it actually uses.

## Conclusion

Zustand's core is small: a closure with state, a set of listeners, and a hook built on `useSyncExternalStore`. That simplicity is what makes it easy to reason about. Wrap writes in a service hook so components express intent, read through narrow selectors so components re-render only when their data changes, and the store stays out of the way.
