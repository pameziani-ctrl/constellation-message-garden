import { describe, expect, it } from 'vitest';
import { buildContribution, contributionStars } from '@/lib/contribution';

describe('Contribution rules', () => {
  it('connects selected stars in their chosen order', () => {
    const input = buildContribution('Light', 'Thank you', false, [4, 0, 9]);
    expect(input.p_star_positions.points).toEqual([contributionStars[4], contributionStars[0], contributionStars[9]]);
    expect(input.p_star_positions.connections).toEqual([0, 1, 2]);
  });
  it('allows an omitted name', () => {
    expect(buildContribution('', 'Thank you', false, [0, 1]).p_name).toBe('');
  });
  it('requires a message', () => {
    expect(() => buildContribution('', '  ', false, [0, 1])).toThrow('Write a message');
  });
  it('requires at least two stars', () => {
    expect(() => buildContribution('', 'Thank you', false, [0])).toThrow('at least two');
  });
  it('preserves the anonymous choice without sending any author identity', () => {
    const input = buildContribution('', 'Thank you', true, [0, 1]);
    expect(input.p_is_anonymous).toBe(true);
    expect(Object.keys(input).sort()).toEqual(['p_is_anonymous', 'p_message', 'p_name', 'p_star_positions']);
  });
});
