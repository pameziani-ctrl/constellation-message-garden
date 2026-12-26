export interface StarSeed {
  x: number;
  y: number;
  radius: number;
  baseAlpha: number;
  twinkleSpeed: number;
  twinklePhase: number;
  color: string;
}

export interface StarPosition {
  x: number;
  y: number;
}

export interface ConstellationShape {
  points: StarPosition[];
  connections: number[];
  center: StarPosition;
}

export interface PublicConstellation {
  id: string;
  name: string;
  message: string;
  star_positions: ConstellationShape;
  created_at: string;
  slot?: number | null;
}

export interface ContributorProfile {
  id: string;
  email: string;
  display_name: string;
  role: 'contributor' | 'recipient';
  is_active: boolean;
  created_at: string;
}
