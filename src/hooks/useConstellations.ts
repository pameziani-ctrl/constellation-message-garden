import { useEffect } from 'react';
import { useQueryClient, useSuspenseQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { skyQueryOptions } from '@/lib/sky';

export function useConstellations() {
  const queryClient = useQueryClient();
  const { data } = useSuspenseQuery(skyQueryOptions);
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    let subscribed = false;
    const refresh = () => {
      clearTimeout(timer);
      timer = setTimeout(() => { void queryClient.invalidateQueries({ queryKey: skyQueryOptions.queryKey }); }, 150);
    };
    const channel = supabase.channel('public-sky').on('broadcast', { event: 'changed' }, refresh).subscribe(status => {
      if (status === 'SUBSCRIBED') {
        const state = queryClient.getQueryState(skyQueryOptions.queryKey);
        if (subscribed || (state && Date.now() - state.dataUpdatedAt > 10000 && state.fetchStatus !== 'fetching')) refresh();
        subscribed = true;
      }
    });
    return () => { clearTimeout(timer); void supabase.removeChannel(channel); };
  }, [queryClient]);
  return { ...data, status: data.errorMessage ? 'error' as const : data.constellations.length ? 'ready' as const : 'empty' as const };
}
