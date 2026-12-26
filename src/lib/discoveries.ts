import { supabase } from '@/integrations/supabase/client';

// Fire-and-forget: failures here are logged, never surfaced to visitors.
export async function recordDiscovery(constellationId: string): Promise<void> {
  const { error } = await supabase.rpc('record_discovery', {
    p_constellation_id: constellationId,
  });
  if (error) {
    console.error('discovery record failed', error);
  }
}
