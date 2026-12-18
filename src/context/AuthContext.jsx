import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { supabase, isSupabaseConfigured, ADMIN_EMAIL_HINTS } from '../lib/supabaseClient';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);

  const checkAdminStatus = useCallback(async (activeUser, isCurrent = () => true) => {
    if (!activeUser || !supabase) {
      setIsAdmin(false);
      return false;
    }
    const email = (activeUser.email || '').toLowerCase();
    try {
      const { data, error } = await supabase.rpc('is_organizer');
      if (!error && typeof data === 'boolean') {
        const allowed = data || ADMIN_EMAIL_HINTS.includes(email);
        if (isCurrent()) setIsAdmin(allowed);
        return allowed;
      }
    } catch {
      // Fallback to env hint if RPC is not deployed yet
    }
    const hintMatch = ADMIN_EMAIL_HINTS.includes(email);
    if (isCurrent()) setIsAdmin(hintMatch);
    return hintMatch;
  }, []);

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      setLoading(false);
      return;
    }
    let revision = 0;
    let timer;
    let activeUserId;
    const { data: listener } = supabase.auth.onAuthStateChange((event, session) => {
      const nextUser = session?.user ?? null;
      setUser(nextUser);
      if (event === 'TOKEN_REFRESHED' && nextUser && activeUserId === nextUser.id) return;
      activeUserId = nextUser?.id;
      const current = ++revision;
      clearTimeout(timer);
      if (!nextUser) {
        setIsAdmin(false);
        setLoading(false);
        return;
      }
      setLoading(true);
      setIsAdmin(false);
      // Supabase delivers INITIAL_SESSION and refresh events while holding its auth lock.
      timer = setTimeout(async () => {
        await checkAdminStatus(nextUser, () => current === revision);
        if (current === revision) setLoading(false);
      }, 0);
    });

    return () => {
      revision++;
      clearTimeout(timer);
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
