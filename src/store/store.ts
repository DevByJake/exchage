import { combineSlices, configureStore } from "@reduxjs/toolkit";

import { baseApi } from "./api/base-api";
import { authSlice } from "./features/auth/auth-slice";

const rootReducer = combineSlices(baseApi, authSlice);

/**
 * A fresh store per call (MASTER.md §4c): one per request on the server,
 * one per browser tab on the client (held in StoreProvider).
 */
export function makeStore() {
  return configureStore({
    reducer: rootReducer,
    middleware: (getDefaultMiddleware) => getDefaultMiddleware().concat(baseApi.middleware),
    devTools: process.env.NODE_ENV !== "production",
  });
}

export type AppStore = ReturnType<typeof makeStore>;
export type RootState = ReturnType<typeof rootReducer>;
export type AppDispatch = AppStore["dispatch"];
