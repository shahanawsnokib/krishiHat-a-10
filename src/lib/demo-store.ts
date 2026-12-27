"use client";

import { useSyncExternalStore } from "react";
import { authClient } from "@/lib/auth-client";
import { demoSeed } from "@/lib/demo-data";
import type { DemoState, DemoUser } from "@/types/demo";

// Sample data stays in browser storage. Better Auth supplies the signed-in account.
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
  const session = authClient.useSession();
  const profile = session.data?.user;
  const role = profile?.role === "user" ? "buyer" : profile?.role;
  const user: DemoUser | undefined = profile && !profile.disabled &&
    (role === "buyer" || role === "operator" || role === "admin")
    ? { id: profile.id, name: profile.name, role, district: profile.district || "Dhaka",
        email: profile.email, image: profile.image ?? undefined, phone: profile.phone ?? undefined, address: profile.address ?? undefined,
        group: profile.farmName ?? profile.group ?? undefined, verified: profile.isVerified === true || profile.verified === true }
    : undefined;
  return { state, hydrated: hydrated && !session.isPending, user };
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

// Reset removes local demo changes and restores the original sample records.
export function resetDemo() {
  updateDemo(() => demoSeed);
}
// A short unique ID lets new local records be referenced by other demo records.
export function demoId(prefix: string) {
  return prefix + "-" + crypto.randomUUID().slice(0, 8);
}
