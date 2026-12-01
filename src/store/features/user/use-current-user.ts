"use client";

import { useAppSelector } from "@/store/hooks";
import { selectAuthStatus } from "../auth/auth-slice";
import { useGetMyProfileQuery } from "./user-api";

/**
 * The session status plus the signed-in profile. The profile query only runs
 * once a session exists, and is shared (cached) by every component using it.
 */
export function useCurrentUser() {
  const status = useAppSelector(selectAuthStatus);
  const { data: profile, isLoading } = useGetMyProfileQuery(undefined, { skip: status !== "authenticated" });
  return { status, profile, isLoadingProfile: isLoading };
}
