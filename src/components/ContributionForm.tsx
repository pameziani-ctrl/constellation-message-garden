import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { buildContribution, contributionStars } from '@/lib/contribution';
import { skyQueryOptions } from '@/lib/sky';
import type { Json } from '@/integrations/supabase/types';

export default function ContributionForm() {
  const [selected, setSelected] = useState<number[]>([]);
  const [name, setName] = useState('');
  const [message, setMessage] = useState('');
  const [anonymous, setAnonymous] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const queryClient = useQueryClient();
  const mutation = useMutation({
    mutationFn: async () => {
      const input = buildContribution(name, message, anonymous, selected);
      const { data, error } = await supabase.rpc('submit_constellation', {
        ...input, p_star_positions: input.p_star_positions as unknown as Json,
      });
      if (error || !data) throw new Error('Your constellation could not be saved. Check your invitation and try again.');
      return data;
    },
    onSuccess: async () => {
      setSaved(true); setSelected([]); setName(''); setMessage(''); setAnonymous(false); setError(null);
      await queryClient.invalidateQueries({ queryKey: skyQueryOptions.queryKey });
    },
    onError: (error: Error) => setError(error.message),
  });
  const toggle = (index: number) => {
    setSaved(false); setError(null);
    setSelected(current => current.includes(index) ? current.filter(i => i !== index) : [...current, index]);
  };
  const path = selected.map((index, i) => {
    const star = contributionStars[index];
    return star ? `${i === 0 ? 'M' : 'L'} ${star.x * 100} ${star.y * 100}` : '';
  }).join(' ');
  const fieldClass = 'w-full rounded-xl border border-starlight-300/20 bg-night-900/70 px-4 py-3 text-sm text-starlight-100 focus:outline-none focus:ring-2 focus:ring-aurora-300/60';
  return <form onSubmit={e => { e.preventDefault(); setSaved(false); setError(null); mutation.mutate(); }} className="mt-5 space-y-4">
    <p id="star-instructions" className="text-sm text-starlight-300/80">Select stars in order to connect them. Select a star again to remove it.</p>
    <fieldset disabled={mutation.isPending} aria-describedby="star-instructions" className="relative mx-auto aspect-square w-full max-w-xs rounded-xl border border-starlight-300/15 bg-night-900/70">
      <legend className="sr-only">Select constellation stars</legend>
      <svg aria-hidden="true" viewBox="0 0 100 100" className="pointer-events-none absolute inset-0 h-full w-full"><path d={path} fill="none" stroke="currentColor" strokeWidth="0.5" className="text-aurora-300" /></svg>
      {contributionStars.map((star, index) => <button key={index} type="button" aria-label={`Star ${index + 1}`} aria-pressed={selected.includes(index)} onClick={() => toggle(index)}
        style={{ left: `${star.x * 100}%`, top: `${star.y * 100}%` }}
        className="absolute flex h-10 w-10 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full text-starlight-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-aurora-300">
        <span aria-hidden="true" className={selected.includes(index) ? 'h-2.5 w-2.5 rounded-full bg-aurora-300 ring-4 ring-aurora-300/20' : 'h-1.5 w-1.5 rounded-full bg-starlight-100/70'} />
      </button>)}
    </fieldset>
    <div className="flex items-center justify-between text-xs text-starlight-300/80"><span>{selected.length} stars selected</span><button type="button" disabled={mutation.isPending} onClick={() => { setSelected([]); setSaved(false); }} className="text-aurora-300">Clear stars</button></div>
    <label className="block text-sm text-starlight-300">Constellation name (optional)<input value={name} onChange={e => setName(e.target.value)} maxLength={100} disabled={mutation.isPending} className={`${fieldClass} mt-2`} /></label>
    <label className="block text-sm text-starlight-300">Your message<textarea value={message} onChange={e => setMessage(e.target.value)} required maxLength={5000} rows={4} disabled={mutation.isPending} className={`${fieldClass} mt-2`} /></label>
    <label className="flex items-center gap-3 text-sm text-starlight-300"><input type="checkbox" checked={anonymous} onChange={e => setAnonymous(e.target.checked)} disabled={mutation.isPending} className="h-4 w-4 accent-aurora-300" />Keep my authorship anonymous</label>
    {error && <p role="alert" className="text-sm text-rose-300">{error}</p>}
    {saved && <p role="status" className="text-sm text-aurora-300">Your constellation is saved. Return to the sky to see it.</p>}
    <button type="submit" disabled={mutation.isPending} className="w-full rounded-full border border-starlight-300/25 bg-night-700/50 px-6 py-3 text-sm text-starlight-200 disabled:opacity-50">{mutation.isPending ? 'Saving…' : 'Place my constellation'}</button>
  </form>;
}
