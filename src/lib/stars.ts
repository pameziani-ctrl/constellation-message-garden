import type { StarSeed } from '@/types';

function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const STAR_TINTS = [
  '#EAF2FF',
  '#D6E4FF',
  '#CFE0FF',
  '#C7D8F5',
  '#CDD3F7',
  '#D9CBF2',
  '#BFD4F0',
];

export function generateStars(count: number, seed = 20261226): StarSeed[] {
  const rand = mulberry32(seed);
  const stars: StarSeed[] = [];
  for (let i = 0; i < count; i++) {
    const bright = rand() < 0.045;
    stars.push({
      x: rand(),
      y: rand(),
      radius: bright ? 1.6 + rand() * 1.2 : 0.3 + rand() * 1.1,
      baseAlpha: bright ? 0.75 + rand() * 0.25 : 0.25 + rand() * 0.55,
      twinkleSpeed: 0.3 + rand() * 1.4,
      twinklePhase: rand() * Math.PI * 2,
      color: STAR_TINTS[Math.floor(rand() * STAR_TINTS.length)] ?? '#EAF2FF',
    });
  }
  return stars;
}
