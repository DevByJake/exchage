"use client";

import { useCallback, useSyncExternalStore } from "react";

import type { ObjectId } from "@/store/api/api-types";

/**
 * Presence + typing (MASTER.md §4c Real-time). A tiny external store instead of
 * Redux: these change many times a second, and only the few components that
 * show them should re-render.
 */

const TYPING_TIMEOUT_MS = 4_000;

const online = new Set<ObjectId>();
/** conversationId → userId → expiry timer */
const typing = new Map<ObjectId, Map<ObjectId, ReturnType<typeof setTimeout>>>();
const listeners = new Set<() => void>();
let version = 0;

function emit() {
  version++;
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

const getVersion = () => version;

export const presence = {
  setOnline(userId: ObjectId, isOnline: boolean) {
    if (isOnline === online.has(userId)) return;
    if (isOnline) online.add(userId);
    else online.delete(userId);
    emit();
  },
  setManyOnline(userIds: ObjectId[]) {
    const before = online.size;
    for (const id of userIds) online.add(id);
    if (online.size !== before) emit();
  },
  setTyping(conversationId: ObjectId, userId: ObjectId, isTyping: boolean) {
    const users = typing.get(conversationId) ?? new Map();
    const existing = users.get(userId);
    if (existing) clearTimeout(existing);
    if (isTyping) {
      // Auto-clear in case the "stopped typing" event never arrives.
      users.set(userId, setTimeout(() => presence.setTyping(conversationId, userId, false), TYPING_TIMEOUT_MS));
    } else {
      users.delete(userId);
    }
    if (users.size) typing.set(conversationId, users);
    else typing.delete(conversationId);
    emit();
  },
  /** On logout: drop everything and clear pending timers. */
  reset() {
    online.clear();
    typing.forEach((users) => users.forEach((t) => clearTimeout(t)));
    typing.clear();
    emit();
  },
};

export function useIsOnline(userId: ObjectId | null | undefined): boolean {
  const read = useCallback(() => (userId ? online.has(userId) : false), [userId]);
  useSyncExternalStore(subscribe, getVersion, () => 0);
  return read();
}

export function useTypingUserIds(conversationId: ObjectId | null | undefined): ObjectId[] {
  useSyncExternalStore(subscribe, getVersion, () => 0);
  return conversationId ? [...(typing.get(conversationId)?.keys() ?? [])] : [];
}
