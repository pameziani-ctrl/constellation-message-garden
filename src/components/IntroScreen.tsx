import { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';

interface IntroScreenProps {
  onEnter: () => void;
}

export default function IntroScreen({ onEnter }: IntroScreenProps) {
  const reduceMotion = useReducedMotion();
  const [showHint, setShowHint] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setShowHint(true), reduceMotion ? 200 : 2600);
    return () => clearTimeout(t);
  }, [reduceMotion]);

  return (
    <motion.div
      className="fixed inset-0 z-30 flex flex-col items-center justify-center px-6 text-center"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: reduceMotion ? 0 : 1.2, ease: 'easeInOut' } }}
      transition={{ duration: reduceMotion ? 0 : 1.6, ease: 'easeOut' }}
    >
      <motion.p
        className="mb-8 text-[0.65rem] font-light uppercase tracking-widest2 text-aurora-300/80 sm:text-xs"
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: reduceMotion ? 0 : 0.5, duration: 1.2 }}
      >
        A sky full of small thanks
      </motion.p>

      <motion.h1
        className="font-serif text-5xl font-light leading-[1.15] text-glow text-starlight-100 sm:text-7xl md:text-8xl"
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: reduceMotion ? 0 : 0.9, duration: 1.6, ease: 'easeOut' }}
      >
        Our Little Universe
      </motion.h1>

      <motion.p
        className="mt-8 max-w-md font-serif text-lg italic font-light text-starlight-300/90 sm:text-xl"
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: reduceMotion ? 0 : 1.7, duration: 1.4, ease: 'easeOut' }}
      >
        Some people leave a little light wherever they go.
      </motion.p>

      <motion.div
        className="absolute bottom-14 flex flex-col items-center gap-3"
        initial={{ opacity: 0 }}
        animate={{ opacity: showHint ? 1 : 0 }}
        transition={{ duration: 1.4 }}
      >
        <button
          onClick={onEnter}
          className="group rounded-full border border-starlight-300/25 bg-night-800/40 px-8 py-3 text-[0.7rem] font-light uppercase tracking-widest2 text-starlight-200 backdrop-blur-sm transition-all duration-500 hover:border-aurora-300/50 hover:bg-night-700/50 hover:text-starlight-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-aurora-300/60"
        >
          Look up
        </button>
        <span className="text-[0.6rem] font-light uppercase tracking-widest2 text-starlight-300/50">
          Explore the stars
        </span>
      </motion.div>
    </motion.div>
  );
}
