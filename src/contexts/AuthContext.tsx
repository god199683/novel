import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { Session, User } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';
import { clearAllCache } from '../lib/dataCache';
import {
  extractUsername,
  normalizeUsername,
  translateAuthError,
  usernameToEmail,
} from '../lib/auth';

interface AuthResult {
  error: string | null;
  needsEmailConfirmation?: boolean;
}

interface AuthContextValue {
  session: Session | null;
  user: User | null;
  username: string;
  loading: boolean;
  signIn: (username: string, password: string) => Promise<AuthResult>;
  signUp: (username: string, password: string) => Promise<AuthResult>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;

    supabase.auth
      .getSession()
      .then(({ data }) => {
        if (!mounted) return;
        setSession(data.session ?? null);
        setLoading(false);
      })
      .catch(() => {
        if (!mounted) return;
        setLoading(false);
      });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession ?? null);
      setLoading(false);
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  const value = useMemo<AuthContextValue>(() => {
    const user = session?.user ?? null;
    const username = extractUsername(user);

    return {
      session,
      user,
      username,
      loading,
      async signIn(rawUsername: string, password: string): Promise<AuthResult> {
        const email = usernameToEmail(rawUsername);
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (error) {
          return { error: translateAuthError(error.message) };
        }
        return { error: null };
      },
      async signUp(rawUsername: string, password: string): Promise<AuthResult> {
        const cleanUsername = normalizeUsername(rawUsername);
        const email = usernameToEmail(cleanUsername);
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: {
              username: cleanUsername,
            },
          },
        });

        if (error) {
          return { error: translateAuthError(error.message) };
        }

        // Supabase에서 Email Confirmation이 켜져 있으면 session이 즉시 반환되지 않습니다.
        if (!data.session) {
          return {
            error: null,
            needsEmailConfirmation: true,
          };
        }

        return { error: null };
      },
      async signOut(): Promise<void> {
        clearAllCache();
        await supabase.auth.signOut();
      },
    };
  }, [session, loading]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return ctx;
}
