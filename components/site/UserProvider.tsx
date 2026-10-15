"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import type { PublicUser } from "@/lib/users";

interface Ctx {
  user: PublicUser | null;
  loading: boolean;
  refresh: () => Promise<void>;
  setUser: (u: PublicUser | null) => void;
}

const UserCtx = createContext<Ctx>({ user: null, loading: true, refresh: async () => {}, setUser: () => {} });

export function UserProvider({ initial, children }: { initial: PublicUser | null; children: React.ReactNode }) {
  const [user, setUser] = useState<PublicUser | null>(initial);
  const [loading, setLoading] = useState(false);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/me", { cache: "no-store" });
      setUser((await res.json()).user ?? null);
    } catch {}
    setLoading(false);
  }, []);

  // Poll while signed in so price alerts and notifications arrive live.
  useEffect(() => {
    if (!user) return;
    const id = setInterval(() => !document.hidden && refresh(), 20000);
    return () => clearInterval(id);
  }, [user?.id, refresh]); // eslint-disable-line react-hooks/exhaustive-deps

  return <UserCtx.Provider value={{ user, loading, refresh, setUser }}>{children}</UserCtx.Provider>;
}

export const useUser = () => useContext(UserCtx);

/** POST helper that updates the user context from the response. */
export async function userAction(url: string, data: unknown, setUser: (u: PublicUser | null) => void, method = "POST") {
  const res = await fetch(url, { method, headers: { "Content-Type": "application/json" }, body: method === "DELETE" ? undefined : JSON.stringify(data) });
  const out = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(out.error ?? "Something went wrong");
  if (out.user) setUser(out.user);
  return out;
}
