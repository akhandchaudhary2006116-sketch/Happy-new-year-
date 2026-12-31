import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion, MotionConfig } from 'framer-motion';
import { BottomNav, TopBar } from './components/ChapterNav';
import { SlideLetter } from './components/SlideLetter';
import { SlideMemories } from './components/SlideMemories';
import { SlideSurprise } from './components/SlideSurprise';
import { SlideWelcome } from './components/SlideWelcome';
import { WinterAtmosphere } from './components/WinterAtmosphere';
import { CHAPTERS } from './data/content';
import { audioEngine } from './utils/audio';
import { recordSurpriseEvent } from './utils/supabaseMemories';

export default function App() {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [direction, setDirection] = useState(1);
  const [musicEnabled, setMusicEnabled] = useState(false);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const goToSlide = useCallback(
    (nextIndex: number) => {
      const clamped = Math.max(0, Math.min(CHAPTERS.length - 1, nextIndex));
      if (clamped === currentSlide) return;
      setDirection(clamped > currentSlide ? 1 : -1);
      setCurrentSlide(clamped);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [currentSlide],
  );

  const handleToggleMusic = useCallback(() => {
    setMusicEnabled((prev) => {
      const next = !prev;
      if (next) {
        audioEngine.start();
      } else {
        audioEngine.stop();
      }
      return next;
    });
  }, []);

  useEffect(() => {
    return () => {
      audioEngine.stop();
    };
  }, []);

  // Gentle desktop keyboard navigation (disabled while viewing lightbox)
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (lightboxOpen) return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      if (e.key === 'ArrowRight') goToSlide(currentSlide + 1);
      if (e.key === 'ArrowLeft') goToSlide(currentSlide - 1);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [currentSlide, goToSlide, lightboxOpen]);

  const slideVariants = {
    enter: (dir: number) => ({
      opacity: 0,
      x: dir > 0 ? 36 : -36,
      scale: 0.99,
    }),
    center: {
      opacity: 1,
      x: 0,
      scale: 1,
    },
    exit: (dir: number) => ({
      opacity: 0,
      x: dir > 0 ? -36 : 36,
      scale: 0.99,
    }),
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative min-h-dvh w-full overflow-x-hidden bg-[#120b18] text-[#fbf5ed]">
        {/* Persistent Winter Wonderland Atmosphere */}
        <WinterAtmosphere />

        {/* Compact Top Chapter Header + Music Toggle */}
        <TopBar
          currentSlide={currentSlide}
          musicEnabled={musicEnabled}
          onToggleMusic={handleToggleMusic}
          onGoHome={() => goToSlide(0)}
          onSelectSlide={goToSlide}
        />

        {/* Four Interactive Chapters */}
        <main className="relative z-10 min-h-dvh w-full">
          <AnimatePresence mode="wait" custom={direction}>
            <motion.div
              key={currentSlide}
              custom={direction}
              variants={slideVariants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: 0.52, ease: [0.16, 1, 0.3, 1] }}
              className="w-full"
            >
              {currentSlide === 0 && (
                <SlideWelcome onOpenSurprise={() => goToSlide(1)} />
              )}
              {currentSlide === 1 && (
                <SlideLetter
                  onNextSlide={() => goToSlide(2)}
                  onEnvelopeOpen={() => {
                    audioEngine.playEnvelopeChime(musicEnabled);
                    void recordSurpriseEvent('letter_opened');
                  }}
                />
              )}
              {currentSlide === 2 && (
                <SlideMemories
                  onNextSlide={() => goToSlide(3)}
                  onLightboxChange={setLightboxOpen}
                />
              )}
              {currentSlide === 3 && (
                <SlideSurprise
                  onGiftOpen={() => {
                    audioEngine.playGiftSparkle(musicEnabled);
                    void recordSurpriseEvent('gift_opened');
                  }}
                  onRestartAll={() => goToSlide(0)}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </main>

        {/* Bottom Progress & Prev/Next Controls (hidden when lightbox is open) */}
        {!lightboxOpen && (
          <BottomNav
            currentSlide={currentSlide}
            totalSlides={CHAPTERS.length}
            onPrev={() => goToSlide(currentSlide - 1)}
            onNext={() => goToSlide(currentSlide + 1)}
            onSelectSlide={goToSlide}
          />
        )}
      </div>
    </MotionConfig>
  );
}
