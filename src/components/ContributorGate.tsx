import { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowLeft, Lock, LogOut } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import ContributionForm from '@/components/ContributionForm';

interface ContributorGateProps {
  onBack: () => void;
}

export default function ContributorGate({ onBack }: ContributorGateProps) {
  const reduceMotion = useReducedMotion();
  const { session, profile, loading, signIn, signOut } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const firstVisit = async () => {
    if (!email.trim() || password.length < 8) { setError('Enter your email and a new password of at least eight characters.'); return; }
    setSubmitting(true); setError(null);
    const { error } = await supabase.auth.signUp({ email: email.trim(), password, options: { emailRedirectTo: window.location.origin } });
    setSubmitting(false);
    if (error) setError('We could not start your first visit. Try signing in or resetting your password.');
    else setNotice('Check your email to verify your address. Only invited accounts can access contributor profiles.');
  };

  const resetPassword = async () => {
    if (!email.trim()) { setError('Enter your email first.'); return; }
    setSubmitting(true); setError(null);
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), { redirectTo: `${window.location.origin}/reset-password` });
    setSubmitting(false);
    if (error) setError('The email could not be sent. Please try again.');
    else setNotice('If this email has an account, a password reset link is on its way.');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    const { ok } = await signIn(email.trim(), password);
    if (!ok) {
      setError('Those words do not open the sky. Please check and try again.');
    }
    setSubmitting(false);
  };

  const handleSignOut = async () => {
    await signOut();
  };

  return (
    <motion.div
      className="fixed inset-0 z-40 flex flex-col items-center overflow-y-auto px-6 py-8"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: reduceMotion ? 0 : 0.6 }}
    >
      <motion.div
        className={`soft-glow my-auto w-full shrink-0 ${session && profile?.role === 'contributor' ? 'max-w-lg' : 'max-w-sm'} rounded-2xl border border-starlight-300/15 bg-night-800/85 p-8`}
        initial={{ opacity: 0, y: reduceMotion ? 0 : 24 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: reduceMotion ? 0 : 16 }}
        transition={{ duration: reduceMotion ? 0 : 0.6, ease: 'easeOut' }}
      >
        <div className="mb-6 flex items-center gap-3 text-aurora-300/90">
          <Lock size={16} strokeWidth={1.5} />
          <span className="text-[0.6rem] font-light uppercase tracking-widest2">
            Contributor sky
          </span>
        </div>

        {loading ? (
          <p className="py-6 text-center text-sm font-light text-starlight-300/70">
            Listening for your arrival…
          </p>
        ) : session && !profile ? (
          <>
            <h2 className="font-serif text-2xl text-starlight-100">Your sky is not linked yet</h2>
            <p className="mt-3 text-sm text-starlight-300/80">This account has no active invitation. Only the three authorized contributors can place constellations.</p>
            <button type="button" onClick={handleSignOut} className="mt-6 text-sm text-aurora-300">Leave the sky</button>
          </>
        ) : session && profile ? (
          <>
            <h2 className="font-serif text-2xl font-light text-starlight-100">
              Welcome back, {profile.display_name}
            </h2>
            {profile.role === 'contributor' && profile.is_active ? <ContributionForm /> : <p className="mt-3 text-sm text-starlight-300/80">You can explore the sky. Contribution tools are only available to authorized contributors.</p>}
            <button
              type="button"
              onClick={handleSignOut}
              className="mt-7 flex w-full items-center justify-center gap-2 rounded-full border border-starlight-300/25 bg-night-700/50 px-6 py-3 text-[0.65rem] font-light uppercase tracking-widest2 text-starlight-200 transition-all duration-500 hover:border-aurora-300/50 hover:text-starlight-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-aurora-300/60"
            >
              <LogOut size={13} strokeWidth={1.5} />
              Leave the sky
            </button>
          </>
        ) : (
          <>
            <h2 className="font-serif text-2xl font-light text-starlight-100">
              For those invited
            </h2>
            <p className="mt-3 text-sm font-light leading-relaxed text-starlight-300/80">
              Enter the name of your star and the word you were given to place
              your own light among these skies.
            </p>

            <form onSubmit={handleSubmit} className="mt-7 space-y-4">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setError(null);
                }}
                placeholder="Name of your star"
                aria-label="Contributor email"
                autoComplete="email"
                className="w-full rounded-full border border-starlight-300/20 bg-night-900/70 px-5 py-3 text-sm font-light text-starlight-100 placeholder:text-starlight-300/35 focus:border-aurora-300/60 focus:outline-none focus:ring-1 focus:ring-aurora-300/50"
              />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setError(null);
                }}
                placeholder="Your word"
                aria-label="Contributor password"
                autoComplete="current-password"
                className="w-full rounded-full border border-starlight-300/20 bg-night-900/70 px-5 py-3 text-sm font-light text-starlight-100 placeholder:text-starlight-300/35 focus:border-aurora-300/60 focus:outline-none focus:ring-1 focus:ring-aurora-300/50"
              />
              {error && (
                <p className="text-xs font-light text-rose-300/90" role="alert">
                  {error}
                </p>
              )}
              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-full border border-starlight-300/25 bg-night-700/50 px-6 py-3 text-[0.65rem] font-light uppercase tracking-widest2 text-starlight-200 transition-all duration-500 hover:border-aurora-300/50 hover:text-starlight-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-aurora-300/60 disabled:opacity-50"
              >
                {submitting ? 'Opening…' : 'Enter'}
              </button>
              {notice && <p role="status" className="text-xs leading-relaxed text-aurora-300">{notice}</p>}
              <button type="button" disabled={submitting} onClick={firstVisit} className="w-full text-xs text-aurora-300 disabled:opacity-50">First visit — verify my email</button>
              <button type="button" disabled={submitting} onClick={resetPassword} className="w-full text-xs text-starlight-300/70 disabled:opacity-50">Forgot your word?</button>
            </form>
          </>
        )}
      </motion.div>

      <button
        type="button"
        onClick={onBack}
        className="mt-8 flex items-center gap-2 text-[0.6rem] font-light uppercase tracking-widest2 text-starlight-300/60 transition-colors hover:text-starlight-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-aurora-300/60"
      >
        <ArrowLeft size={13} strokeWidth={1.5} />
        Return to the sky
      </button>
    </motion.div>
  );
}
