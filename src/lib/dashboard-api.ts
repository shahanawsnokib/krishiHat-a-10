"use client";

import { useEffect, useState } from "react";
import { requestProtectedApi } from "./auth-client";

export async function dashboardRequest<T>(path: string, method = "GET", body?: object): Promise<T> {
  const response = await requestProtectedApi(path, {
    method,
    ...(body ? { headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) } : {}),
  });
  if (response.status === 204) return undefined as T;
  const result = await response.json();
  if (!response.ok) throw new Error(result.message || "The request could not be completed.");
  return result;
}

export function useDashboardData<T>(path: string) {
  const [version, setVersion] = useState(0);
  const [result, setResult] = useState<{ path: string; data?: T; error?: string } | null>(null);
  useEffect(() => {
    if (!path) return;
    let active = true;
    dashboardRequest<T>(path).then(
      data => { if (active) setResult({ path, data }); },
      error => { if (active) setResult({ path, error: error instanceof Error ? error.message : "Could not load data." }); },
    );
    return () => { active = false; };
  }, [path, version]);
  const current = result?.path === path ? result : null;
  return { data: current?.data, error: current?.error, loading: Boolean(path) && !current,
    reload: () => setVersion(value => value + 1) };
}
