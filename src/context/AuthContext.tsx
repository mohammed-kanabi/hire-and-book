import type { Session, User } from "@supabase/supabase-js";
import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "@tanstack/react-router";
import {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

import type { Profile } from "@/@types/database.types";
import { supabase } from "@/lib/supabase";

export type SignUpProfileData = {
  first_name?: string;
  last_name?: string;
  phone?: string;
};

export type AuthContextValue = {
  session: Session | null;
  user: User | null;
  profile: Profile | null;
  loading: boolean;
  isAuthenticated: boolean;
  isVendor: boolean;
  isAdmin: boolean;
  signUp: (
    email: string,
    password: string,
    profileData?: SignUpProfileData,
  ) => Promise<{ needsEmailConfirmation: boolean }>;
  signIn: (email: string, password: string) => Promise<void>;
  signInWithGoogle: () => Promise<void>;
  signOut: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  updatePassword: (newPassword: string) => Promise<void>;
  refreshProfile: () => Promise<void>;
};

export const AuthContext = createContext<AuthContextValue | null>(null);

async function fetchProfile(userId: string): Promise<Profile | null> {
  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", userId)
    .maybeSingle();
  if (error) {
    // eslint-disable-next-line no-console
    console.error("[evently] failed to load profile", error);
    return null;
  }
  return data;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const lastUserIdRef = useRef<string | null>(null);

  const loadProfileFor = useCallback(async (userId: string | null) => {
    if (!userId) {
      setProfile(null);
      lastUserIdRef.current = null;
      return;
    }
    if (lastUserIdRef.current === userId && profile?.id === userId) return;
    lastUserIdRef.current = userId;
    const p = await fetchProfile(userId);
    setProfile(p);
  }, [profile?.id]);

  useEffect(() => {
    let mounted = true;

    const log = (...args: unknown[]) => {
      if (import.meta.env.DEV) console.info("[auth]", ...args);
    };

    // 1) Subscribe FIRST so we don't miss events.
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, newSession) => {
      if (!mounted) return;
      log(_event, { userId: newSession?.user?.id ?? null, at: new Date().toISOString() });
      setSession(newSession);
      // Defer profile fetch + cache invalidation so we never block the
      // auth callback (Supabase guidance — avoid awaiting inside listener).
      setTimeout(() => {
        void loadProfileFor(newSession?.user.id ?? null);
        queryClient.invalidateQueries();
        router.invalidate();
      }, 0);
    });

    // 2) Then read existing session.
    void supabase.auth.getSession().then(({ data }) => {
      if (!mounted) return;
      log("RESTORE", {
        hasSession: !!data.session,
        userId: data.session?.user?.id ?? null,
        expiresAt: data.session?.expires_at ?? null,
      });
      setSession(data.session);
      void loadProfileFor(data.session?.user.id ?? null).finally(() => {
        if (mounted) setLoading(false);
      });
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const signUp = useCallback<AuthContextValue["signUp"]>(
    async (email, password, profileData) => {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo:
            typeof window !== "undefined" ? window.location.origin : undefined,
          data: profileData ?? {},
        },
      });
      if (error) throw error;
      // If email confirmation is enabled, session is null until the user clicks the link.
      return { needsEmailConfirmation: !data.session };
    },
    [],
  );

  const signIn = useCallback<AuthContextValue["signIn"]>(async (email, password) => {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
  }, []);

  const signInWithGoogle = useCallback<AuthContextValue["signInWithGoogle"]>(async () => {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo:
          typeof window !== "undefined" ? window.location.origin : undefined,
      },
    });
    if (error) throw error;
  }, []);

  const signOut = useCallback<AuthContextValue["signOut"]>(async () => {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
  }, []);

  const resetPassword = useCallback<AuthContextValue["resetPassword"]>(
    async (email) => {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo:
          typeof window !== "undefined"
            ? `${window.location.origin}/reset-password`
            : undefined,
      });
      if (error) throw error;
    },
    [],
  );

  const updatePassword = useCallback<AuthContextValue["updatePassword"]>(
    async (newPassword) => {
      const { error } = await supabase.auth.updateUser({ password: newPassword });
      if (error) throw error;
    },
    [],
  );

  const refreshProfile = useCallback<AuthContextValue["refreshProfile"]>(async () => {
    const uid = session?.user.id ?? null;
    lastUserIdRef.current = null;
    await loadProfileFor(uid);
  }, [session?.user.id, loadProfileFor]);

  const user = session?.user ?? null;

  const value = useMemo<AuthContextValue>(
    () => ({
      session,
      user,
      profile,
      loading,
      isAuthenticated: !!session,
      isVendor: profile?.role === "vendor",
      isAdmin: profile?.role === "admin",
      signUp,
      signIn,
      signInWithGoogle,
      signOut,
      resetPassword,
      updatePassword,
      refreshProfile,
    }),
    [
      session,
      user,
      profile,
      loading,
      signUp,
      signIn,
      signInWithGoogle,
      signOut,
      resetPassword,
      updatePassword,
      refreshProfile,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}