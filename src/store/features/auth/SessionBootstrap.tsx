"use client";

import { useEffect } from "react";

import { hasSessionHint, refreshAccessToken } from "@/store/api/session-refresh";
import { useAppDispatch, useAppStore } from "@/store/hooks";
import { selectAuthStatus, sessionEnded, sessionStarted } from "./auth-slice";

/**
 * Restores the session once per page load (MASTER.md §4c): trades the httpOnly
 * cookie for an access token. Guests (no hint cookie) skip the network call.
 * Renders nothing.
 */
export function SessionBootstrap() {
  const dispatch = useAppDispatch();
  const store = useAppStore();

  useEffect(() => {
    let cancelled = false;
    if (selectAuthStatus(store.getState()) !== "unknown") return;

    if (!hasSessionHint()) {
      dispatch(sessionEnded());
      return;
    }

    refreshAccessToken().then((result) => {
      if (cancelled || selectAuthStatus(store.getState()) !== "unknown") return;
      if (result.kind === "ok") dispatch(sessionStarted(result.accessToken));
      else dispatch(sessionEnded());
    });

    return () => {
      cancelled = true;
    };
  }, [dispatch, store]);

  return null;
}
