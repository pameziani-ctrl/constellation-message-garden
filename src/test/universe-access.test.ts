import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';

// These checks use only the project's public connection settings and never create users.
const env = Object.fromEntries(readFileSync('.env', 'utf8').split('\n').filter(line => line.includes('=') && !line.startsWith('#')).map(line => {
  const index = line.indexOf('=');
  return [line.slice(0, index), line.slice(index + 1).trim().replace(/^['"]|['"]$/g, '')];
}));
const base = env['VITE_SUPABASE_URL'];
const key = env['VITE_SUPABASE_PUBLISHABLE_KEY'];
async function read(path: string) {
  if (!base || !key) throw new Error('Cloud public connection settings missing');
  return fetch(`${base}/rest/v1/${path}`, { headers: { apikey: key } });
}
describe('Universe access boundaries', () => {
  it('lets signed-out visitors read the public sky', async () => {
    const response = await read('public_constellations?select=id,name,message,star_positions,created_at&limit=1');
    expect(response.ok).toBe(true);
  });
  it('never exposes the private author ID through the public view', async () => {
    const response = await read('public_constellations?select=contributor_id&limit=1');
    expect(response.ok).toBe(false);
  });
  it('keeps profiles, roles, identities, and discoveries closed to visitors', async () => {
    for (const table of ['contributor_profiles', 'user_roles', 'imported_identities', 'discoveries']) {
      const response = await read(`${table}?select=*&limit=1`);
      if (response.ok) expect(await response.json()).toEqual([]);
      else expect(response.status).toBeGreaterThanOrEqual(400);
    }
  });
});
