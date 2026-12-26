import { createFileRoute, Link } from '@tanstack/react-router';
import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';

export const Route = createFileRoute('/reset-password')({
  head: () => ({ meta: [
    { title: 'Choose your new word — Our Little Universe' },
    { name: 'description', content: 'Set a new password for your invited account.' },
    { property: 'og:title', content: 'Our Little Universe — Password reset' },
    { property: 'og:description', content: 'Set a new password for your invited account.' },
    { property: 'og:type', content: 'website' },
    { name: 'twitter:card', content: 'summary_large_image' },
  ] }),
  component: ResetPassword,
});
function ResetPassword() {
  const [recovery, setRecovery] = useState(false);
  const [password, setPassword] = useState('');
  const [notice, setNotice] = useState('Open the password reset link from your email to choose a new word.');
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    const hash = new URLSearchParams(window.location.hash.slice(1));
    const fromLink = hash.get('type') === 'recovery';
    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'PASSWORD_RECOVERY' || (fromLink && session)) setRecovery(true);
    });
    if (fromLink) void supabase.auth.getSession().then(({ data }) => { if (data.session) setRecovery(true); });
    return () => data.subscription.unsubscribe();
  }, []);
  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!recovery) return;
    setBusy(true);
    const { error } = await supabase.auth.updateUser({ password });
    setBusy(false);
    if (error) setNotice('Your word could not be changed. Open a fresh reset link and try again.');
    else { setRecovery(false); setNotice('Your new word is saved. Return to the sky to sign in.'); await supabase.auth.signOut(); }
  };
  return <main className="flex min-h-dvh items-center justify-center bg-night-950 p-6">
    <section className="soft-glow w-full max-w-sm rounded-2xl border border-starlight-300/15 bg-night-800/85 p-8">
      <h1 className="font-serif text-3xl text-starlight-100">Choose your new word</h1>
      {recovery ? <form onSubmit={submit} className="mt-6 space-y-4">
        <input aria-label="New password" type="password" autoComplete="new-password" minLength={8} required value={password} onChange={e => setPassword(e.target.value)} className="w-full rounded-full border border-starlight-300/20 bg-night-900 px-5 py-3 text-starlight-100" />
        <button disabled={busy} className="w-full rounded-full border border-starlight-300/25 px-5 py-3 text-starlight-100">{busy ? 'Saving…' : 'Save my new word'}</button>
      </form> : null}
      <p role="status" className="mt-5 text-sm text-starlight-300/80">{notice}</p>
      <Link to="/" className="mt-6 inline-block text-sm text-aurora-300">Return to the sky</Link>
    </section>
  </main>;
}
