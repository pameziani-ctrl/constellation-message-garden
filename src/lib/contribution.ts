import type { ConstellationShape, StarPosition } from '@/types';

export const contributionStars: StarPosition[] = Array.from({ length: 36 }, (_, i) => ({
  x: 0.1 + (i % 6) * 0.16,
  y: 0.1 + Math.floor(i / 6) * 0.16,
}));

export function buildContribution(name: string, message: string, anonymous: boolean, selected: number[]) {
  if (selected.length < 2) throw new Error('Select at least two stars.');
  if (new Set(selected).size !== selected.length || selected.length > 36) throw new Error('Select distinct stars.');
  const points = selected.map(index => {
    const point = contributionStars[index];
    if (!point) throw new Error('Select valid stars.');
    return point;
  });
  if (!message.trim()) throw new Error('Write a message for your constellation.');
  if (message.trim().length > 5000) throw new Error('Keep your message within 5000 characters.');
  if (name.trim().length > 100) throw new Error('Keep the name within 100 characters.');
  const star_positions: ConstellationShape = {
    points,
    connections: points.map((_, i) => i),
    center: { x: 0.5, y: 0.45 },
  };
  return {
    p_name: name.trim(),
    p_message: message.trim(),
    p_is_anonymous: anonymous,
    p_star_positions: star_positions,
  };
}
