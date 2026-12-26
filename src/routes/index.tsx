import { useState } from 'react';
import { createFileRoute, ClientOnly } from '@tanstack/react-router';
import { TransformWrapper, TransformComponent } from 'react-zoom-pan-pinch';
import { skyQueryOptions } from '@/lib/sky';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import Starfield from '@/components/Starfield';
import IntroScreen from '@/components/IntroScreen';
import ConstellationLayer from '@/components/ConstellationLayer';
import ConstellationPanel from '@/components/ConstellationPanel';
import ContributorGate from '@/components/ContributorGate';
import { useConstellations } from '@/hooks/useConstellations';
import { recordDiscovery } from '@/lib/discoveries';
import { fitView } from '@/lib/layout';
import { Moon, Sparkles } from 'lucide-react';

type View = 'intro' | 'explore' | 'contributor';

export const Route = createFileRoute('/')({
  loader: ({ context }) => context.queryClient.ensureQueryData(skyQueryOptions),
  head: () => ({ meta: [
    { title: 'Our Little Universe' },
    { name: 'description', content: 'Our Little Universe — a night sky of messages, written in stars.' },
    { property: 'og:title', content: 'Our Little Universe' },
    { property: 'og:description', content: 'A sky full of small thanks. Explore messages written in stars.' },
    { property: 'og:type', content: 'website' },
    { name: 'twitter:card', content: 'summary_large_image' },
  ] }),
  component: Universe,
  errorComponent: () => <p className="p-8 text-starlight-100">The sky could not be reached. Please refresh and try again.</p>,
  notFoundComponent: () => <p className="p-8 text-starlight-100">This sky could not be found.</p>,
});

function Universe() {
  const [view, setView] = useState<View>('intro');
  const [selectedConstellation, setSelectedConstellation] = useState<string | null>(
    null,
  );
  const reduceMotion = useReducedMotion();
  const sky = useConstellations();

  const selected =
    sky.constellations.find((c) => c.id === selectedConstellation) ?? null;
  const showExploreUi =
    (view === 'explore' || view === 'contributor') &&
    (sky.status === 'ready' || sky.status === 'empty');

  // Until the database provides a slot, fall back to the loading order
  const slots = sky.constellations.map((c, i) => c.slot ?? i);

  const handleSelect = (id: string) => {
    setSelectedConstellation(id);
    recordDiscovery(id);
  };

  return (
    <div className="relative h-dvh w-full overflow-hidden bg-night-950">
      {/* Atmospheric lighting */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0"
        style={{
          background:
            'radial-gradient(ellipse 70% 55% at 25% 20%, rgba(110, 155, 216, 0.14), transparent 65%), radial-gradient(ellipse 60% 50% at 80% 75%, rgba(168, 150, 221, 0.11), transparent 65%), radial-gradient(ellipse 90% 70% at 50% 110%, rgba(10, 18, 40, 0.9), transparent 70%)',
        }}
      />

      <ClientOnly><Starfield /></ClientOnly>

      <AnimatePresence>
        {view === 'intro' && (
          <IntroScreen key="intro" onEnter={() => setView('explore')} />
        )}
      </AnimatePresence>

      {showExploreUi && sky.status === 'ready' && (
        <div className="absolute inset-0">
          {(() => {
          const view = fitView(slots, window.innerWidth, window.innerHeight);
          return (
          <TransformWrapper initialScale={view.scale} initialPositionX={view.x} initialPositionY={view.y} limitToBounds={false} minScale={Math.min(0.6, view.scale)} maxScale={3} wheel={{ step: 0.08 }} centerOnInit={false} doubleClick={{ disabled: true }}>
          <TransformComponent wrapperClass="!w-full !h-full" contentClass="!w-full !h-full">
          {sky.constellations.map((c, i) => (
            <ConstellationLayer
              key={c.id}
              id={c.id}
              name={c.name}
              shape={c.star_positions}
              selected={selectedConstellation === c.id}
              onSelect={handleSelect}
              index={i}
              slot={slots[i] ?? i}
            />
          ))}
          </TransformComponent>
          </TransformWrapper>
          );
          })()}
        </div>
      )}

      {/* Explore header */}
      <AnimatePresence>
        {view === 'explore' && (
          <motion.header
            key="explore-header"
            className="fixed inset-x-0 top-0 z-20 flex items-center justify-between px-5 py-5 sm:px-8"
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ delay: reduceMotion ? 0 : 0.4, duration: 1 }}
          >
            <p className="font-serif text-sm italic font-light text-starlight-300/70">
              Our Little Universe
            </p>
            <button
              type="button"
              onClick={() => setView('contributor')}
              aria-label="Contributor entry"
              className="rounded-full border border-starlight-300/15 bg-night-800/40 p-2.5 text-starlight-300/60 backdrop-blur-sm transition-all duration-500 hover:border-aurora-300/40 hover:text-aurora-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-aurora-300/60"
            >
              <Sparkles size={15} strokeWidth={1.5} />
            </button>
          </motion.header>
        )}
      </AnimatePresence>

      {/* Explore hint / empty sky / error */}
      <AnimatePresence>
        {view === 'explore' && !selectedConstellation && (
          <motion.footer
            key="explore-hint"
            className="pointer-events-none fixed inset-x-0 bottom-8 z-20 flex justify-center px-6"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ delay: reduceMotion ? 0 : 1.6, duration: 1.4 }}
          >
            {sky.status === 'ready' && (
              <p className="flex items-center gap-2 text-[0.6rem] font-light uppercase tracking-widest2 text-starlight-300/45">
                <Moon size={12} strokeWidth={1.5} />
                Touch a constellation to read its message
              </p>
            )}
            {sky.status === 'empty' && (
              <p className="text-center text-[0.6rem] font-light uppercase tracking-widest2 text-starlight-300/45">
                The sky is quiet for now — new lights will appear here soon
              </p>
            )}
            {sky.status === 'error' && (
              <p className="text-center text-xs font-light text-rose-300/80" role="alert">
                {sky.errorMessage}
              </p>
            )}
          </motion.footer>
        )}
      </AnimatePresence>

      <ConstellationPanel
        name={selected?.name ?? null}
        message={selected?.message ?? null}
        loading={false}
        onClose={() => setSelectedConstellation(null)}
      />

      <AnimatePresence>
        {view === 'contributor' && (
          <ContributorGate key="gate" onBack={() => setView('explore')} />
        )}
      </AnimatePresence>
    </div>
  );
}
