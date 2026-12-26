import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import type { ContributorProfile } from '@/types';
import type { Session } from '@supabase/supabase-js';

interface AuthState {
  session: Session | null;
  profile: ContributorProfile | null;
  loading: boolean;
}

export function useAuth(): AuthState & {
  signIn: (
    email: string,
    password: string,
  ) => Promise<{ ok: boolean; errorMessage: string | null }>;
  signOut: () => Promise<void>;
} {
  const [state, setState] = useState<AuthState>({
    session: null,
    profile: null,
    loading: true,
  });

  useEffect(() => {
    let cancelled = false;

    const loadProfile = async (userId: string) => {
      const { data } = await supabase
        .from('contributor_profiles')
        .select('id, email, display_name, is_active, created_at')
        .eq('auth_user_id', userId)
        .maybeSingle();
      if (!data) return null;
      const { data: roles } = await supabase.from('user_roles').select('role').eq('user_id', userId);
      const role = roles?.find(r => r.role === 'contributor' || r.role === 'recipient')?.role;
      if (role !== 'contributor' && role !== 'recipient') return null;
      return { ...data, role } as ContributorProfile;
    };

    const init = async () => {
      const { data } = await supabase.auth.getSession();
      const session = data.session ?? null;
      if (cancelled) return;
      if (!session?.user) {
        setState({ session: null, profile: null, loading: false });
        return;
      }
      const profile = await loadProfile(session.user.id);
      if (!cancelled) {
        setState({ session, profile, loading: false });
      }
    };

    init();

    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      setTimeout(() => { void (async () => {
        if (!session?.user) {
          setState({ session: null, profile: null, loading: false });
          return;
        }
        const profile = await loadProfile(session.user.id);
        if (!cancelled) setState({ session, profile, loading: false });
      })(); }, 0);
    });

    return () => {
      cancelled = true;
      sub.subscription.unsubscribe();
    };
  }, []);

  const signIn = async (email: string, password: string) => {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    if (error || !data.session?.user) {
      return { ok: false, errorMessage: null };
    }
    return { ok: true, errorMessage: null };
  };

  const signOut = async () => {
    await supabase.auth.signOut();
  };

  return { ...state, signIn, signOut };
}
