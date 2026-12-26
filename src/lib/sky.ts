import { queryOptions } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import type { PublicConstellation } from '@/types';

export const skyQueryOptions = queryOptions({
  queryKey: ['public-constellations'],
  queryFn: async () => {
    const rows: PublicConstellation[] = [];
    let offset = 0;
    for (;;) {
      const { data, error } = await supabase.from('public_constellations')
        .select('id, name, message, star_positions, created_at')
        .order('created_at').order('id').range(offset, offset + 499);
      if (error) return { constellations: [], errorMessage: 'The sky could not be reached. Please try again in a moment.' };
      if (!data?.length) break;
      rows.push(...data as unknown as PublicConstellation[]);
      offset += data.length;
    }
    return { constellations: rows, errorMessage: null };
  },
  staleTime: 10000,
});
