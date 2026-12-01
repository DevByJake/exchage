import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

/**
 * Session state (MASTER.md §4c). The access token lives only here, in memory;
 * the refresh token is an httpOnly cookie the browser can't read.
 *
 * status: "unknown" until SessionBootstrap has checked the cookie.
 */
export type AuthStatus = "unknown" | "authenticated" | "guest";

type AuthState = {
  accessToken: string | null;
  status: AuthStatus;
};

const initialState: AuthState = { accessToken: null, status: "unknown" };

export const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    sessionStarted(state, action: PayloadAction<string>) {
      state.accessToken = action.payload;
      state.status = "authenticated";
    },
    accessTokenRefreshed(state, action: PayloadAction<string>) {
      state.accessToken = action.payload;
      state.status = "authenticated";
    },
    sessionEnded(state) {
      state.accessToken = null;
      state.status = "guest";
    },
  },
  selectors: {
    selectAccessToken: (state) => state.accessToken,
    selectAuthStatus: (state) => state.status,
    selectIsAuthenticated: (state) => state.status === "authenticated",
  },
});

export const { sessionStarted, accessTokenRefreshed, sessionEnded } = authSlice.actions;
export const { selectAccessToken, selectAuthStatus, selectIsAuthenticated } = authSlice.selectors;
