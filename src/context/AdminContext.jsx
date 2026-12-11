// Admin auth backed by Supabase Auth.
//
// Migration note (one-time, manual):
//   1. In the Supabase dashboard, Authentication → Users → "Add user", create
//      an admin user with a real email + strong password (the previous
//      VITE_ADMIN_USERNAME / VITE_ADMIN_PASSWORD env vars are now obsolete
//      and should be removed from .env).
//   2. (Optional) Tag the user with an `admin` role via app_metadata if you
//      later want role-checked policies.
//   3. Apply the SQL migration in supabase/migrations/ — admin reads of orders
//      depend on RLS recognising the `authenticated` role.
//
// What this gives you:
//   * Real session tokens issued + refreshed by Supabase (no hand-rolled
//     localStorage trust window).
//   * Server-side credential check (no admin password in the JS bundle).
//   * Auth state stays in sync across tabs via onAuthStateChange.

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useMemo,
} from "react";
import { supabase } from "../lib/supabase";

const AdminContext = createContext();

export const AdminProvider = ({ children }) => {
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState(false);
  const [adminEmail, setAdminEmail] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!supabase) {
      setIsLoading(false);
      return;
    }

    let active = true;

    supabase.auth.getSession().then(({ data }) => {
      if (!active) return;
      const session = data?.session;
      setIsAdminLoggedIn(!!session);
      setAdminEmail(session?.user?.email ?? "");
      setIsLoading(false);
    });

    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      setIsAdminLoggedIn(!!session);
      setAdminEmail(session?.user?.email ?? "");
    });

    return () => {
      active = false;
      sub?.subscription?.unsubscribe();
    };
  }, []);

  const login = useCallback(async (email, password) => {
    if (!supabase) return { ok: false, message: "Auth is not configured." };
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    if (error) {
      return { ok: false, message: error.message };
    }
    setIsAdminLoggedIn(!!data.session);
    setAdminEmail(data.session?.user?.email ?? "");
    return { ok: true };
  }, []);

  const logout = useCallback(async () => {
    if (supabase) await supabase.auth.signOut();
    setIsAdminLoggedIn(false);
    setAdminEmail("");
  }, []);

  const value = useMemo(
    () => ({ isAdminLoggedIn, adminEmail, isLoading, login, logout }),
    [isAdminLoggedIn, adminEmail, isLoading, login, logout],
  );

  return (
    <AdminContext.Provider value={value}>{children}</AdminContext.Provider>
  );
};

export const useAdmin = () => {
  const context = useContext(AdminContext);
  if (!context) throw new Error("useAdmin must be used within AdminProvider");
  return context;
};
