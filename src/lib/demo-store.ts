"use client";

import { useSyncExternalStore } from "react";
import { demoSeed } from "@/lib/demo-data";
import type { DemoState } from "@/types/demo";

// This is only a shared demo store. It does not authenticate anyone.
// React's external-store hook allows all pages to see the same browser data.
const key = "krishihaat-frontend-demo-v2";
let cachedRaw: string | null = null;
let cachedState: DemoState = demoSeed;
const listeners = new Set<() => void>();
// React calls subscribe when a component starts reading the store.
// The returned cleanup function removes its listener when it unmounts.
// The storage event also keeps other tabs of the same website in sync.
function subscribe(listener: () => void) {
  listeners.add(listener);
  const handle = (event: StorageEvent) => {
    if (event.key === key || event.key === null) listener();
  };
  window.addEventListener("storage", handle);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", handle);
  };
}
// Read the latest saved demo data. Reuse the cached object until it changes,
// because useSyncExternalStore expects a stable snapshot between updates.
function getSnapshot(): DemoState {
  try {
    const raw = localStorage.getItem(key);
    if (raw !== cachedRaw) {
      cachedRaw = raw;
      const parsed = raw ? (JSON.parse(raw) as DemoState) : demoSeed;
      cachedState =
        Array.isArray(parsed.users) &&
        Array.isArray(parsed.batches) &&
        Array.isArray(parsed.crops) &&
        Array.isArray(parsed.orders)
          ? parsed
          : demoSeed;
    }
  } catch {
    /* Browser storage may be unavailable; keep in-memory demo state. */
  }
  return cachedState;
}
// Next.js can render pages on the server, where localStorage does not exist.
// Use the initial demo data on the server, then read the browser's data after hydration.
function getServerSnapshot() {
  return demoSeed;
}
const subscribeHydration = () => () => {};
const browserSnapshot = () => true;
const serverHydration = () => false;

export function useDemo() {
  const state = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const hydrated = useSyncExternalStore(
    subscribeHydration,
    browserSnapshot,
    serverHydration,
  );
  // sessionId is simply the selected sample user's ID, not a secure token.
  const user = state.users.find((item) => item.id === state.sessionId);
  return { state, hydrated, user };
}

// Each UI action passes a function that receives the current demo data.
// The new data is saved locally and the subscribed components re-render.
export function updateDemo(update: (state: DemoState) => DemoState) {
  cachedState = update(getSnapshot());
  try {
    cachedRaw = JSON.stringify(cachedState);
    localStorage.setItem(key, cachedRaw);
  } catch {
    /* Persist only when browser storage is available. */
  }
  listeners.forEach((listener) => listener());
}

export function loginDemo(id: string) {
  // Select an existing sample account. No password, Firebase request or JWT is used.
  // When real authentication is added, replace this with the auth provider's sign-in.
  updateDemo((state) => {
    if (!state.users.some((user) => user.id === id))
      throw new Error("Demo account not found.");
    return { ...state, sessionId: id };
  });
}

// Logging out clears the selected sample account, while leaving demo orders intact.
export function logoutDemo() {
  updateDemo((state) => ({ ...state, sessionId: null }));
}
// Reset removes local demo changes and restores the original sample records.
export function resetDemo() {
  updateDemo(() => demoSeed);
}
// A short unique ID lets new local records be referenced by other demo records.
export function demoId(prefix: string) {
  return prefix + "-" + crypto.randomUUID().slice(0, 8);
}
