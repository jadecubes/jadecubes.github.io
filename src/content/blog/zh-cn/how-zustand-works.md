---
title: 'Zustand 的工作原理'
description: '讲解 Zustand 如何通过 useSyncExternalStore 把 store 接入 React，并用一个小型的购买记录示例，追踪一次点击最终让哪些组件重新渲染。'
pubDate: 2025-06-21
updatedDate: 2026-11-30
socialImage: '../../../assets/zustand/redux-data-flow.png'
---

## 概述

React 开发者经常把共享状态放在组件之外，交给 Redux 这样的库来管理。Zustand 保留了 store，但去掉了 action 对象、reducer 和 dispatch，所以组件的代码能保持简短。下图是 Redux 的数据流，也就是 Zustand 缩短的那段流程。本文先讲 Zustand 如何把 store 接入 React，再围绕一个 service hook 实现一个小型的购买记录示例。最有用的部分，是追踪从点击按钮到 React 决定哪些组件要重新渲染，中间发生了什么。

![Redux 数据流：UI 中的事件处理函数向 store dispatch 一个 action，store 中的 reducer 计算出新的状态，UI 再根据这份状态更新](../../../assets/zustand/redux-data-flow.png)

*Redux 的数据流。来源：[Redux 文档](https://redux.js.org/tutorials/fundamentals/part-2-concepts-data-flow#redux-application-data-flow)，文档中以动画展示。*

## 前置知识

**响应性（Reactivity）**。响应式的值一变化，所有依赖它的东西都会自动更新。在 React 里，`useState` 是最简单的例子：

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

**useSyncExternalStore**。React 的一个 hook，让组件可以订阅 React 之外的 store。React 会读取 store 当前的值（也就是它的快照），并在这个值变化时重新渲染组件。详见 [React 文档](https://react.dev/reference/react/useSyncExternalStore)。

**Rehydrate**。应用加载时，或由你主动触发时，从 `localStorage` 这类持久化存储中恢复 store 的状态。

**Slice**。store 的状态中，某个组件关心的那一部分。

**Selector**。从完整状态中取出一个 slice 的函数。

## 核心思想

Zustand [这样描述自己](https://github.com/pmndrs/zustand#readme)：“a small, fast and scalable bearbones state-management solution using simplified flux principles”。在我看来，它可以归结为四点：

1. store 把状态存成一个普通的 JavaScript 对象，放在 React 之外。需要的话，可以用 `persist` 中间件把它存进 `localStorage`。
2. 组件通过 React 的 `useSyncExternalStore` 订阅 store，读取当前的值，并在值变化时重新渲染。
3. 调用 store 的 `setState` 会更新 store 并通知已订阅的组件；这些组件只有在自己选取的 slice 变化时才会重新渲染。
4. 与 Redux 相比，Zustand 保留了 store，但去掉了 action 对象、reducer 和 dispatch。

```mermaid
flowchart TB
  accTitle: Zustand 如何把 store 接入 React
  accDescr: 负责写入的组件调用 Zustand store 的 setState。store 通过 persist 存入 localStorage，也从中加载，并调用自己的 listener。负责读取的组件选取的 slice 变化时，React 的 useSyncExternalStore 才重新渲染该组件。
  writer["负责写入的组件"]
  subgraph zustand["Zustand store"]
    state["状态与 listener"]
  end
  storage[("localStorage")]
  react["React: useSyncExternalStore"]
  reader["负责读取的组件"]

  writer -- "setState" --> state
  state <-- "persist 保存，rehydrate 加载" --> storage
  state -- "调用 listener" --> react
  react -- "选取的 slice 变化时才重新渲染" --> reader
  reader -. "用 selector 订阅" .-> react
```

*各部分如何连接。状态留在 store 里，React 只订阅它。*

### Store

下面是 Zustand store 实现（v5.1）的简化节选。store 是一个闭包，里面存着状态和一组 listener：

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

有两个细节后面会用到：`setState` 会把局部更新合并到状态的顶层，并且每次变更之后都会调用每一个 listener。

### 把 Store 接入 React

`create` 会把 store 包装成一个 hook。组件传入 selector 调用这个 hook 时，`useStore` 会把 store 的 `subscribe` 传给 `useSyncExternalStore`，React 就能让这个组件订阅 store 的变化。这段节选同样做了简化：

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

由于 `Object.assign` 把 store 的 API 复制到了 hook 上，你也可以在组件之外调用 `useBoundStore.setState(...)` 和 `useBoundStore.getState()`。下面的示例正是靠这一点，不订阅 store 也能写入。

## 示例需求

多个组件需要共享每位用户的购买记录：

```ts
interface Purchase {
  total: number
  date: string
  tax: number
}
```

同一位用户可能在多个标签页中打开这个应用。他回到某个标签页时，该标签页应该显示最新保存的购买记录。为此，我们监听 [`visibilitychange`](https://developer.mozilla.org/en-US/docs/Web/API/Document/visibilitychange_event) 和 [`focus`](https://developer.mozilla.org/en-US/docs/Web/API/Window/focus_event) 这两个事件，任意一个触发时就重新加载已保存的状态。

如果标签页一直可见，而你需要它在另一个标签页写入时跟着更新，请改为监听 [`storage` 事件](https://developer.mozilla.org/en-US/docs/Web/API/Window/storage_event)。`localStorage` 变化时，这个事件会在同源的其他标签页中触发；至于写入的那个标签页，内存里已经有这次更新。

## 动手实现

代码把读和写分开。展示数据的组件通过 selector 订阅。只修改数据的组件则调用 service hook 提供的具名 action，这个 hook 什么都不订阅。

**`purchaseStore.ts`**：store、一个用于读取的 hook，以及一个用于写入的函数。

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

selector 返回新对象（比如 `{ total, tax }`）时，必须用 `useShallow`。在 Zustand 5 中，如果 selector 每次调用都返回一个新对象，React 会抛出“Maximum update depth exceeded”，因为每一份快照看起来都和上一份不同。只要各字段浅比较相等，`useShallow` 就返回上一次的对象。这样就不会陷入循环，组件也只有在某个字段真的变化时才重新渲染。

**`usePurchaseSync.ts`**：标签页回到前台时重新加载已保存的状态，只注册一次。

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

这是一种极简的做法。它只在用户回到标签页时起作用，也不会移除另一个标签页已删除的数据。要实现完整的多标签页同步，请使用 `storage` 事件。

**`usePurchaseService.ts`**：单个用户购买记录的具名 action。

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

**`PurchaseEditor.tsx`**：通过 service 表达意图。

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

**`PurchaseSummary.tsx`**：决定要展示哪些数据。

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

**`PurchaseTotal.tsx`**：只选取一个字段。

```tsx
import { usePurchaseSelector } from './purchaseStore'

export function PurchaseTotal({ userId }: { userId: string }) {
  const total = usePurchaseSelector(userId, (p) => p.total)
  return <p>Total: ${total.toFixed(2)}</p>
}
```

**`App.tsx`**：把所有部分组装起来。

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

## 点击“Set Tax”之后发生了什么

所有环节在这里串到了一起。用户点击 **Set Tax = 5.5** 时：

1. `PurchaseEditor` 调用 `setTax(5.5)`，这个函数调用 `updatePurchase`，后者再调用 `usePurchaseStoreBase.setState`。
2. store 把新的购买记录合并进自己的状态，并调用每一个 listener。每个 listener 都来自某个已订阅组件中的 `useSyncExternalStore`，在这里就是 `PurchaseSummary` 和 `PurchaseTotal`。
3. 在每个 listener 内部，React 会用新的状态运行该组件的 selector，并把结果和上一次比较。
   - `PurchaseSummary` 选取的 `tax` 变了，所以 React 安排一次重新渲染。
   - `PurchaseTotal` 只选取 `total`，它没有变化，所以 React 什么都不做。
4. 此时仍在 `setState` 内部：listener 全部调用完之后，`persist` 中间件把新的状态保存到 `localStorage`。
5. 点击处理函数执行完之后，React 重新渲染 `PurchaseSummary`，而且只有这一个组件。`PurchaseEditor` 从未订阅，所以 store 从未通知过它。

这就是 selector 以及读写分离带来的好处：每个组件只为自己实际用到的数据付出成本。

## 总结

Zustand 的核心很小：一个带有状态的闭包、一组 listener，以及一个基于 `useSyncExternalStore` 的 hook。正因为这么简单，才容易推断它的行为。把写入封装进 service hook，让组件表达意图；通过范围小的 selector 读取，让组件只在自己的数据变化时重新渲染；这样一来，store 就不会碍事。

本文的代码已在 Zustand 5.1 和 React 19 下测试通过。
