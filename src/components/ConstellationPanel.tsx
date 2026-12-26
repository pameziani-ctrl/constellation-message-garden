import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { X } from 'lucide-react';

interface ConstellationPanelProps {
  name: string | null;
  message: string | null;
  loading: boolean;
  onClose: () => void;
}

export default function ConstellationPanel({
  name,
  message,
  loading,
  onClose,
}: ConstellationPanelProps) {
  const reduceMotion = useReducedMotion();

  return (
    <AnimatePresence>
      {name && (
        <motion.div
          key="panel-backdrop"
          className="fixed inset-0 z-40 flex items-end justify-center bg-night-950/60 px-4 pb-8 backdrop-blur-[2px] sm:items-center sm:pb-0"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reduceMotion ? 0 : 0.4 }}
          onClick={onClose}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={`About constellation ${name}`}
            className="soft-glow relative w-full max-w-md rounded-2xl border border-starlight-300/15 bg-night-800/85 p-8 text-center"
            initial={{ opacity: 0, y: reduceMotion ? 0 : 32, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: reduceMotion ? 0 : 24, scale: 0.97 }}
            transition={{ duration: reduceMotion ? 0 : 0.5, ease: 'easeOut' }}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="absolute right-4 top-4 rounded-full p-2 text-starlight-300/60 transition-colors hover:text-starlight-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-aurora-300/60"
            >
              <X size={18} strokeWidth={1.5} />
            </button>

            <p className="text-[0.6rem] font-light uppercase tracking-widest2 text-aurora-300/80">
              Constellation
            </p>
            <h2 className="mt-3 font-serif text-3xl font-light text-glow text-starlight-100 sm:text-4xl">
              {name}
            </h2>

            <div className="mx-auto my-6 h-px w-16 bg-gradient-to-r from-transparent via-aurora-300/60 to-transparent" />

            {loading ? (
              <p className="font-serif text-base italic font-light text-starlight-300/70">
                The stars are aligning…
              </p>
            ) : (
              <p className="font-serif text-base italic font-light leading-relaxed text-starlight-300/85">
                {message}
              </p>
            )}

            <button
              type="button"
              onClick={onClose}
              className="mt-8 rounded-full border border-starlight-300/25 px-7 py-2.5 text-[0.65rem] font-light uppercase tracking-widest2 text-starlight-200 transition-all duration-500 hover:border-aurora-300/50 hover:bg-night-700/60 hover:text-starlight-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-aurora-300/60"
            >
              Back to the sky
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
