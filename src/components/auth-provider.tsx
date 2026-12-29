"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type MouseEvent,
  type ReactNode,
} from "react";
import { fetchMe, logoutAccount } from "@/lib/api";
import type { PetHubUser } from "@/lib/types";

type ThemeMode = "light" | "dark";

interface AuthContextValue {
  user: PetHubUser | null;
  loading: boolean;
  theme: ThemeMode;
  setUser: (u: PetHubUser | null) => void;
  refreshUser: () => Promise<void>;
  logout: () => Promise<void>;
  toggleTheme: (e?: MouseEvent<HTMLButtonElement>) => void;
  isAdmin: boolean;
  isVet: boolean;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<PetHubUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [theme, setTheme] = useState<ThemeMode>("dark");

  useEffect(() => {
    const saved =
      typeof window !== "undefined" ? window.localStorage.getItem("petcare-theme") : null;
    const initial: ThemeMode = saved === "light" || saved === "dark" ? saved : "dark";
    setTheme(initial);
    document.documentElement.setAttribute("data-theme", initial);
  }, []);

  const refreshUser = useCallback(async () => {
    try {
      const me = await fetchMe();
      setUser(me);
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshUser();
  }, [refreshUser]);

  const logout = useCallback(async () => {
    try {
      await logoutAccount();
    } catch {
      // ignore
    }
    setUser(null);
  }, []);

  const toggleTheme = useCallback((e?: MouseEvent<HTMLButtonElement>) => {
    const apply = () => {
      setTheme((prev) => {
        const next: ThemeMode = prev === "dark" ? "light" : "dark";
        document.documentElement.setAttribute("data-theme", next);
        window.localStorage.setItem("petcare-theme", next);
        return next;
      });
    };

    const doc = document as Document & {
      startViewTransition?: (cb: () => void) => { ready: Promise<void> };
    };
    if (!doc.startViewTransition || !e) {
      apply();
      return;
    }

    const x = e.clientX;
    const y = e.clientY;
    const maxRadius = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y),
    );
    const transition = doc.startViewTransition(apply);
    void transition.ready.then(() => {
      document.documentElement.animate(
        {
          clipPath: [
            `circle(0px at ${x}px ${y}px)`,
            `circle(${maxRadius}px at ${x}px ${y}px)`,
          ],
        },
        {
          duration: 420,
          easing: "cubic-bezier(0.22, 1, 0.36, 1)",
          pseudoElement: "::view-transition-new(root)",
        },
      );
    });
  }, []);

  const perms = user?.permissions ?? [];
  const isAdmin = perms.includes("platform:admin");
  const isVet = user?.accountType === "vet";

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      loading,
      theme,
      setUser,
      refreshUser,
      logout,
      toggleTheme,
      isAdmin,
      isVet,
    }),
    [user, loading, theme, refreshUser, logout, toggleTheme, isAdmin, isVet],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
