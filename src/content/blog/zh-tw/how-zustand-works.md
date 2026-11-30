---
title: 'Zustand 的運作原理'
description: '說明 Zustand 如何透過 useSyncExternalStore 把 store 接上 React，並用一個小型的購買紀錄範例，追蹤一次點擊最後讓哪些元件重新渲染。'
pubDate: 2025-06-21
updatedDate: 2026-11-30
socialImage: '../../../assets/zustand/redux-data-flow.png'
---

## 摘要

React 開發者常把共用的狀態放在元件之外，交給 Redux 這類函式庫管理。Zustand 保留了 store，但拿掉 action 物件、reducer 和 dispatch，所以元件的程式碼能保持簡短。下圖是 Redux 的資料流，也就是 Zustand 縮短的那段流程。本文先說明 Zustand 如何把 store 接上 React，再以 service hook 為中心，實作一個小型的購買紀錄範例。最有用的部分，是追蹤從按下按鈕到 React 決定哪些元件要重新渲染，中間發生了什麼事。

![Redux 資料流：UI 裡的事件處理函式向 store dispatch 一個 action，store 裡的 reducer 算出新的狀態，UI 再依這份狀態更新](../../../assets/zustand/redux-data-flow.png)

*Redux 的資料流。來源：[Redux 文件](https://redux.js.org/tutorials/fundamentals/part-2-concepts-data-flow#redux-application-data-flow)，文件中以動畫呈現。*

## 先備知識

**響應性（Reactivity）**。響應式的值一改變，所有依賴它的東西都會自動更新。在 React 裡，`useState` 是最簡單的例子：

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

**useSyncExternalStore**。React 的一個 hook，讓元件能訂閱 React 之外的 store。React 會讀取 store 目前的值（也就是它的快照），並在這個值改變時重新渲染元件。詳見 [React 文件](https://react.dev/reference/react/useSyncExternalStore)。

**Rehydrate**。應用程式載入時，或由你主動觸發時，從 `localStorage` 這類持久化儲存空間還原 store 的狀態。

**Slice**。store 的狀態中，某個元件在意的那一部分。

**Selector**。從完整狀態中挑出一個 slice 的函式。

## 核心概念

Zustand [形容自己](https://github.com/pmndrs/zustand#readme)是「a small, fast and scalable bearbones state-management solution using simplified flux principles」。在我看來，它可以歸結成四個概念：

1. store 把狀態存成一個普通的 JavaScript 物件，放在 React 之外。需要的話，可以用 `persist` middleware 把它存進 `localStorage`。
2. 元件透過 React 的 `useSyncExternalStore` 訂閱 store，讀取目前的值，並在值改變時重新渲染。
3. 呼叫 store 的 `setState` 會更新 store 並通知已訂閱的元件；這些元件只有在自己選取的 slice 改變時才會重新渲染。
4. 和 Redux 相比，Zustand 保留了 store，但拿掉 action 物件、reducer 和 dispatch。

```mermaid
flowchart TB
  accTitle: Zustand 如何把 store 接上 React
  accDescr: 負責寫入的元件呼叫 Zustand store 的 setState。store 透過 persist 存入 localStorage，也從中載入，並呼叫自己的 listener。負責讀取的元件選取的 slice 改變時，React 的 useSyncExternalStore 才重新渲染該元件。
  writer["負責寫入的元件"]
  subgraph zustand["Zustand store"]
    state["狀態與 listener"]
  end
  storage[("localStorage")]
  react["React: useSyncExternalStore"]
  reader["負責讀取的元件"]

  writer -- "setState" --> state
  state <-- "persist 儲存，rehydrate 載入" --> storage
  state -- "呼叫 listener" --> react
  react -- "選取的 slice 改變時才重新渲染" --> reader
  reader -. "用 selector 訂閱" .-> react
```

*各部分如何串接。狀態留在 store 裡，React 只訂閱它。*

### Store

以下是 Zustand store 實作（v5.1）的簡化節錄。store 是一個閉包，裡面存著狀態和一組 listener：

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

有兩個細節後面會用到：`setState` 會把局部更新合併進狀態的最上層，而且每次變更之後都會呼叫每一個 listener。

### 把 Store 接上 React

`create` 會把 store 包成一個 hook。元件傳入 selector 呼叫這個 hook 時，`useStore` 會把 store 的 `subscribe` 傳給 `useSyncExternalStore`，React 就能讓這個元件訂閱 store 的變更。這段節錄同樣經過簡化：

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

因為 `Object.assign` 把 store 的 API 複製到 hook 上，你也可以在元件之外呼叫 `useBoundStore.setState(...)` 和 `useBoundStore.getState()`。下面的範例就是靠這一點，不訂閱 store 也能寫入。

## 範例需求

好幾個元件需要共用每位使用者的購買紀錄：

```ts
interface Purchase {
  total: number
  date: string
  tax: number
}
```

同一位使用者可能在好幾個分頁開著這個應用程式。他回到某個分頁時，該分頁應該顯示最新儲存的購買紀錄。為此，我們監聽 [`visibilitychange`](https://developer.mozilla.org/en-US/docs/Web/API/Document/visibilitychange_event) 和 [`focus`](https://developer.mozilla.org/en-US/docs/Web/API/Window/focus_event) 這兩個事件，任一個觸發時就重新載入已儲存的狀態。

如果分頁一直顯示在畫面上，而你需要它在另一個分頁寫入時跟著更新，請改為監聽 [`storage` 事件](https://developer.mozilla.org/en-US/docs/Web/API/Window/storage_event)。`localStorage` 改變時，這個事件會在同源的其他分頁觸發；至於寫入的那個分頁，記憶體裡已經有這次更新。

## 動手實作

程式碼把讀取和寫入分開。顯示資料的元件透過 selector 訂閱。只修改資料的元件則呼叫 service hook 提供的具名 action，這個 hook 什麼都不訂閱。

**`purchaseStore.ts`**：store、一個讀取用的 hook，以及一個寫入用的函式。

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

selector 回傳新物件（例如 `{ total, tax }`）時，一定要用 `useShallow`。在 Zustand 5 裡，如果 selector 每次呼叫都回傳一個新物件，React 會拋出「Maximum update depth exceeded」，因為每一份快照看起來都和上一份不同。只要各欄位淺層比較相等，`useShallow` 就回傳前一次的物件。這樣就不會陷入迴圈，元件也只有在某個欄位真的改變時才重新渲染。

**`usePurchaseSync.ts`**：分頁回到前景時重新載入已儲存的狀態，只註冊一次。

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

這是一種極簡的做法。它只在使用者回到分頁時有用，也不會移除另一個分頁已刪除的資料。要做到完整的多分頁同步，請使用 `storage` 事件。

**`usePurchaseService.ts`**：單一使用者購買紀錄的具名 action。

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

**`PurchaseEditor.tsx`**：透過 service 表達意圖。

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

**`PurchaseSummary.tsx`**：決定要顯示哪些資料。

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

**`PurchaseTotal.tsx`**：只選取一個欄位。

```tsx
import { usePurchaseSelector } from './purchaseStore'

export function PurchaseTotal({ userId }: { userId: string }) {
  const total = usePurchaseSelector(userId, (p) => p.total)
  return <p>Total: ${total.toFixed(2)}</p>
}
```

**`App.tsx`**：把全部串起來。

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

## 點下「Set Tax」之後發生了什麼事

所有環節在這裡串在一起。使用者點下 **Set Tax = 5.5** 時：

1. `PurchaseEditor` 呼叫 `setTax(5.5)`，這個函式呼叫 `updatePurchase`，後者再呼叫 `usePurchaseStoreBase.setState`。
2. store 把新的購買紀錄合併進自己的狀態，並呼叫每一個 listener。每個 listener 都來自某個已訂閱元件裡的 `useSyncExternalStore`，在這裡就是 `PurchaseSummary` 和 `PurchaseTotal`。
3. 在每個 listener 裡，React 會用新的狀態執行該元件的 selector，並把結果和前一次比較。
   - `PurchaseSummary` 選取的 `tax` 改變了，所以 React 排定一次重新渲染。
   - `PurchaseTotal` 只選取 `total`，它沒有改變，所以 React 什麼都不做。
4. 此時仍在 `setState` 裡：listener 都呼叫完之後，`persist` middleware 把新的狀態存進 `localStorage`。
5. 點擊處理函式執行完之後，React 重新渲染 `PurchaseSummary`，而且只有這個元件。`PurchaseEditor` 從未訂閱，所以 store 從未通知過它。

這就是 selector 以及讀寫分離帶來的好處：每個元件只為自己實際用到的資料付出成本。

## 結語

Zustand 的核心很小：一個帶有狀態的閉包、一組 listener，以及一個建立在 `useSyncExternalStore` 之上的 hook。正因為這麼簡單，才容易推斷它的行為。把寫入包進 service hook，讓元件表達意圖；透過範圍小的 selector 讀取，讓元件只在自己的資料改變時重新渲染；這樣一來，store 就不會礙事。

本文的程式碼已用 Zustand 5.1 和 React 19 測試過。
