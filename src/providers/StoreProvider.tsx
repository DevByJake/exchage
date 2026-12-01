"use client";

import { setupListeners } from "@reduxjs/toolkit/query";
import { useEffect, useState } from "react";
import { Provider } from "react-redux";

import { SessionBootstrap } from "@/store/features/auth/SessionBootstrap";
import { SocketProvider } from "@/store/features/realtime/SocketProvider";
import { makeStore } from "@/store/store";

/**
 * One store per browser tab (and per request during SSR), created lazily so it
 * survives re-renders (MASTER.md §4c).
 */
export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [store] = useState(makeStore);

  // refetchOnFocus/refetchOnReconnect listeners; unsubscribe on unmount to avoid leaks.
  useEffect(() => setupListeners(store.dispatch), [store]);

  return (
    <Provider store={store}>
      <SessionBootstrap />
      <SocketProvider>{children}</SocketProvider>
    </Provider>
  );
}
