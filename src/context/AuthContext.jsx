import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { supabase, isSupabaseConfigured, ADMIN_EMAIL_HINTS } from '../lib/supabaseClient';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);

  const checkAdminStatus = useCallback(async (activeUser) => {
    if (!activeUser || !supabase) {
      setIsAdmin(false);
      return false;
    }
    const email = (activeUser.email || '').toLowerCase();
    try {
      const { data, error } = await supabase.rpc('is_organizer');
      if (!error && typeof data === 'boolean') {
        const allowed = data || ADMIN_EMAIL_HINTS.includes(email);
        setIsAdmin(allowed);
        return allowed;
      }
    } catch {
      // Fallback to env hint if RPC is not deployed yet
    }
    const hintMatch = ADMIN_EMAIL_HINTS.includes(email);
    setIsAdmin(hintMatch);
    return hintMatch;
  }, []);

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      setLoading(false);
      return;
    }
    let mounted = true;

    supabase.auth.getSession().then(async ({ data }) => {
      if (!mounted) return;
      const currentUser = data?.session?.user ?? null;
      setUser(currentUser);
      await checkAdminStatus(currentUser);
      if (mounted) setLoading(false);
    });

    const { data: listener } = supabase.auth.onAuthStateChange(async (_event, session) => {
      const nextUser = session?.user ?? null;
      setUser(nextUser);
      await checkAdminStatus(nextUser);
      setLoading(false);
    });

    return () => {
      mounted = false;
      listener?.subscription?.unsubscribe();
    };
  }, [checkAdminStatus]);

  const signIn = async ({ email, password }) => {
    if (!supabase) throw new Error('Supabase is not configured. Check your .env file.');
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
    return data;
  };

  const signUp = async ({ email, password, fullName }) => {
    if (!supabase) throw new Error('Supabase is not configured. Check your .env file.');
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { full_name: fullName } },
    });
    if (error) throw error;
    return data;
  };

  const signOut = async () => {
    if (!supabase) return;
    await supabase.auth.signOut();
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAdmin,
        isConfigured: isSupabaseConfigured,
        signIn,
        signUp,
        signOut,
        refreshAdmin: () => checkAdminStatus(user),
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
