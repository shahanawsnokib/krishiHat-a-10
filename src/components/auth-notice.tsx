"use client";

import { useEffect, useSyncExternalStore } from "react";

const key = "krishihaat-auth-notice";
const eventName = "krishihaat-auth-notice";

function subscribe(notify: () => void) {
  window.addEventListener(eventName, notify);
  return () => window.removeEventListener(eventName, notify);
}

function readNotice() {
  try {
    return sessionStorage.getItem(key);
  } catch {
    return null;
  }
}

export function saveAuthNotice(message: string) {
  try {
    sessionStorage.setItem(key, message);
    window.dispatchEvent(new Event(eventName));
  } catch {
    // Signing in still works when browser storage is disabled.
  }
}

export function AuthNotice() {
  const message = useSyncExternalStore(subscribe, readNotice, () => null);
  useEffect(() => {
    if (!message) return;
    const timeout = window.setTimeout(() => {
      sessionStorage.removeItem(key);
      window.dispatchEvent(new Event(eventName));
    }, 4500);
    return () => window.clearTimeout(timeout);
  }, [message]);
  if (!message) return null;
  return <p role="status" className="fixed bottom-5 right-5 z-50 rounded-xl bg-primary px-4 py-3 text-sm text-white shadow-lg">{message}</p>;
}
