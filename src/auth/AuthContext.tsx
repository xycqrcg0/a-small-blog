import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { api, authStore } from "../lib/api";

type AuthUser = { username: string };

type AuthContextValue = {
  token: string | null;
  user: AuthUser | null;
  loading: boolean;
  login: (username: string, password: string) => Promise<void>;
  logout: () => void;
};

const Ctx = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(authStore.token);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState<boolean>(Boolean(authStore.token));

  useEffect(() => {
    const unsub = authStore.subscribe((t) => {
      setToken(t);
      if (!t) setUser(null);
    });
    return unsub;
  }, []);

  useEffect(() => {
    let cancelled = false;
    if (!token) { setLoading(false); return; }
    setLoading(true);
    api
      .me()
      .then((d) => { if (!cancelled) { setUser(d.user); setLoading(false); } })
      .catch(() => {
        if (cancelled) return;
        authStore.set(null);
        setUser(null);
        setLoading(false);
      });
    return () => { cancelled = true; };
  }, [token]);

  async function login(username: string, password: string) {
    const r = await api.login(username, password);
    authStore.set(r.token);
    setUser(r.user);
  }

  function logout() {
    authStore.set(null);
    setUser(null);
  }

  return (
    <Ctx.Provider value={{ token, user, loading, login, logout }}>
      {children}
    </Ctx.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const v = useContext(Ctx);
  if (!v) throw new Error("useAuth must be used within <AuthProvider>");
  return v;
}
