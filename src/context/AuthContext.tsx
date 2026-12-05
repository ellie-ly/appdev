import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { supabase } from '../lib/supabase';
import type { Profile } from '../types';

export interface SignUpInput {
  role: 'student' | 'teacher';
  email: string;
  password: string;
  lastName: string;
  firstName: string;
  middleInitial: string;
  /** Student number (9 digits) for students, Faculty ID for teachers */
  schoolId: string;
  course: string; // students only
  year: number; // students only
  section: string; // students only
}

interface AuthValue {
  userId: string | null;
  profile: Profile | null;
  loading: boolean;
  /** Green message shown on the login screen (e.g. after signing up) */
  notice: string | null;
  clearNotice: () => void;
  signIn: (email: string, password: string) => Promise<string | null>;
  signUp: (input: SignUpInput) => Promise<string | null>;
  signOut: () => Promise<void>;
  updateProfile: (updates: Partial<Profile>) => Promise<string | null>;
}

const AuthContext = createContext<AuthValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [userId, setUserId] = useState<string | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [initializing, setInitializing] = useState(true);
  const [loadedUid, setLoadedUid] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const signingUp = useRef(false);
  const loading = initializing || (userId !== null && loadedUid !== userId);

  // Track the session. (No awaited Supabase calls inside the listener.)
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setUserId(data.session?.user?.id ?? null);
      setInitializing(false);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      if (signingUp.current) return; // sign-up must NOT log the person in
      setUserId(session?.user?.id ?? null);
      if (!session) {
        setProfile(null);
        setLoadedUid(null);
      }
    });
    return () => listener.subscription.unsubscribe();
  }, []);

  // Load the profile whenever the user id changes.
  useEffect(() => {
    if (!userId) return;
    let cancelled = false;
    supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .maybeSingle()
      .then(({ data }) => {
        if (cancelled) return;
        setProfile((data as Profile | null) ?? null);
        setLoadedUid(userId);
      });
    return () => {
      cancelled = true;
    };
  }, [userId]);

  const signIn: AuthValue['signIn'] = async (email, password) => {
    setNotice(null);
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    return error ? error.message : null;
  };

  const signUp: AuthValue['signUp'] = async (i) => {
    const isStudent = i.role === 'student';

    // 1) Server-side pre-check: email domain, 9-digit number, duplicates, faculty ID ↔ name match
    const { data: problem, error: rpcErr } = await supabase.rpc('check_signup', {
      p_role: i.role,
      p_email: i.email.trim(),
      p_school_id: i.schoolId.trim(),
      p_last: i.lastName.trim(),
      p_first: i.firstName.trim(),
      p_middle: i.middleInitial.trim(),
    });
    if (rpcErr) return rpcErr.message;
    if (problem) return problem as string;

    // 2) Create the auth user. A database trigger creates the profile from this metadata.
    signingUp.current = true;
    try {
      const { data, error } = await supabase.auth.signUp({
        email: i.email.trim(),
        password: i.password,
        options: {
          data: {
            role: i.role,
            last_name: i.lastName.trim(),
            first_name: i.firstName.trim(),
            middle_initial: i.middleInitial.trim().toUpperCase(),
            school_id: i.schoolId.trim(),
            course: isStudent ? i.course : null,
            year_level: isStudent ? i.year : null,
            section: isStudent ? i.section : null,
          },
        },
      });
      if (error) return error.message;

      // 3) Don't enter the portal — the person must log in first.
      if (data.session) await supabase.auth.signOut();
      setNotice(
        data.session
          ? 'Account created successfully! Please log in.'
          : 'Account created! Check your CvSU email to confirm it, then log in.'
      );
      return null;
    } finally {
      signingUp.current = false;
    }
  };

  const signOut = async () => {
    await supabase.auth.signOut();
    setProfile(null);
    setLoadedUid(null);
    setUserId(null);
  };

  const updateProfile: AuthValue['updateProfile'] = async (updates) => {
    if (!profile) return 'Not signed in.';
    const { data, error } = await supabase
      .from('profiles')
      .update(updates)
      .eq('id', profile.id)
      .select()
      .single();
    if (error) return error.message;
    setProfile(data as Profile);
    return null;
  };

  const clearNotice = useCallback(() => setNotice(null), []);

  return (
    <AuthContext.Provider
      value={{ userId, profile, loading, notice, clearNotice, signIn, signUp, signOut, updateProfile }}
    >
      {children}
    </AuthContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
