import { motion, useReducedMotion } from 'framer-motion';
import { cellStyle } from '@/lib/layout';
import type { ConstellationShape, StarPosition } from '@/types';

interface ConstellationLayerProps {
  id: string;
  name: string;
  shape: ConstellationShape;
  selected: boolean;
  onSelect: (id: string) => void;
  index: number;
  slot: number;
}

export default function ConstellationLayer({
  id,
  name,
  shape,
  selected,
  onSelect,
  index,
  slot,
}: ConstellationLayerProps) {
  const reduceMotion = useReducedMotion();
  const active = selected;

  return (
    <motion.button
      key={id}
      type="button"
      onClick={() => onSelect(id)}
      className="absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer focus:outline-none"
      style={cellStyle(slot)}
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: reduceMotion ? 0 : 2.4 + Math.min(index, 8) * 0.3, duration: 2, ease: 'easeOut' }}
      whileHover={{ scale: 1.04 }}
      whileTap={{ scale: 0.97 }}
      aria-label={`Constellation ${name}`}
    >
      <svg
        className="overflow-visible"
        width={280}
        height={280}
        viewBox="0 0 280 280"
      >
        {(() => {
          const localPoints = shape.points.map((p: StarPosition) => ({
            x: 40 + p.x * 200,
            y: 40 + p.y * 200,
          }));
          const connections =
            shape.connections.length > 0
              ? shape.connections
              : localPoints.map((_: unknown, i: number) => i).concat(0);
          const path = connections
            .map((i, n) => `${n === 0 ? 'M' : 'L'}${localPoints[i]?.x ?? 0},${localPoints[i]?.y ?? 0}`)
            .join(' ');
          return (
            <>
              <motion.path
                d={path}
                fill="none"
                stroke="rgba(184, 204, 245, 0.35)"
                strokeWidth={1}
                strokeLinejoin="round"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: active ? 1 : 0.5 }}
                transition={{ duration: reduceMotion ? 0 : 2.2, ease: 'easeInOut' }}
              />
              {localPoints.map((p, i) => (
                <motion.circle
                  key={i}
                  cx={p.x}
                  cy={p.y}
                  r={active ? 4.2 : 3.2}
                  fill="#EAF2FF"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: active ? 1 : 0.75 }}
                  transition={{
                    delay: reduceMotion ? 0 : 2.6 + i * 0.15,
                    duration: 1.2,
                  }}
                  style={{
                    filter: 'drop-shadow(0 0 6px rgba(198, 216, 245, 0.9))',
                  }}
                />
              ))}
            </>
          );
        })()}
      </svg>
      <span
        className={`pointer-events-none absolute left-1/2 top-full mt-1 -translate-x-1/2 whitespace-nowrap text-[0.6rem] font-light uppercase tracking-widest2 transition-colors duration-500 ${
          active ? 'text-aurora-300' : 'text-starlight-300/60'
        }`}
      >
        {name}
      </span>
    </motion.button>
  );
}
