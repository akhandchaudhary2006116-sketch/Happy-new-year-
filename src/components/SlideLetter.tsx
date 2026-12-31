import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Heart, RotateCcw } from 'lucide-react';
import { ASSETS, SLIDE_2_COPY } from '../data/content';

interface SlideLetterProps {
  onNextSlide: () => void;
  onEnvelopeOpen: () => void;
}

const BURST_ITEMS = Array.from({ length: 16 }, (_, i) => {
  const angle = (i / 16) * Math.PI * 2 + (i % 2 === 0 ? 0.1 : -0.1);
  const dist = 95 + (i % 3) * 48;
  return {
    id: i,
    x: Math.cos(angle) * dist,
    y: Math.sin(angle) * dist - 42,
    rotate: (i % 2 === 0 ? 1 : -1) * (25 + (i * 19) % 70),
    isHeart: i % 3 === 0,
    size: i % 3 === 0 ? 15 : 10 + (i % 3) * 3,
    delay: (i % 4) * 0.04,
  };
});

export function SlideLetter({ onNextSlide, onEnvelopeOpen }: SlideLetterProps) {
  const [stage, setStage] = useState<'sealed' | 'opening' | 'opened'>('sealed');
  const [burstKey, setBurstKey] = useState(0);

  const handleOpenEnvelope = () => {
    if (stage !== 'sealed') return;
    setStage('opening');
    setBurstKey((k) => k + 1);
    onEnvelopeOpen();
    window.setTimeout(() => {
      setStage('opened');
    }, 950);
  };

  const handleRefold = () => {
    setStage('sealed');
  };

  return (
    <section
      aria-label="A Letter From My Heart"
      className="relative flex min-h-dvh w-full flex-col items-center justify-center px-4 pb-24 pt-20 sm:px-6 sm:pb-24 sm:pt-20"
    >
      <AnimatePresence mode="wait">
        {stage !== 'opened' ? (
          <motion.div
            key="envelope-view"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: -12 }}
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            className="relative flex w-full max-w-md flex-col items-center"
          >
            {/* Instruction above envelope */}
            <p className="font-serif-story mb-8 text-center text-lg italic text-[#f2cdd6] sm:mb-10 sm:text-xl">
              {SLIDE_2_COPY.aboveEnvelope}
            </p>

            {/* Interactive 3D Envelope */}
            <div className="relative flex w-full items-center justify-center">
              {/* Soft golden halo behind envelope */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute h-56 w-80 rounded-full bg-[#e6c687]/14 blur-3xl"
              />

              {/* Subtle rose petal & glowing heart burst on open */}
              <AnimatePresence>
                {stage === 'opening' && (
                  <div
                    key={burstKey}
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center"
                  >
                    {BURST_ITEMS.map((item) => (
                      <motion.div
                        key={item.id}
                        initial={{ x: 0, y: 0, opacity: 1, scale: 0.4, rotate: 0 }}
                        animate={{
                          x: item.x,
                          y: item.y,
                          opacity: [1, 1, 0],
                          scale: [0.5, 1.15, 0.8],
                          rotate: item.rotate,
                        }}
                        transition={{ duration: 1.05, delay: item.delay, ease: 'easeOut' }}
                        className="absolute"
                      >
                        {item.isHeart ? (
                          <Heart
                            style={{ width: item.size, height: item.size }}
                            className="fill-[#e8a6b7] text-[#f6d89c]"
                          />
                        ) : (
                          <span
                            style={{
                              width: item.size,
                              height: item.size * 0.62,
                            }}
                            className="block rounded-full bg-gradient-to-br from-[#f2cdd6] to-[#c7758b]"
                          />
                        )}
                      </motion.div>
                    ))}
                  </div>
                )}
              </AnimatePresence>

              <button
                type="button"
                onClick={handleOpenEnvelope}
                aria-label="Open love letter envelope"
                className="group perspective-1200 relative w-[310px] rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e6c687] focus-visible:ring-offset-4 focus-visible:ring-offset-[#120b18] sm:w-[376px]"
              >
                <div className="preserve-3d relative aspect-[16/10.5] w-full rounded-lg shadow-[0_24px_60px_rgba(0,0,0,0.55),0_0_32px_rgba(230,198,135,0.12)] transition-transform duration-300 group-hover:-translate-y-1.5 group-active:scale-[0.98]">
                  {/* Back inner wall of envelope */}
                  <div className="absolute inset-0 rounded-lg border border-[#c9a45c]/65 bg-[#e6d0cc]" />

                  {/* Emerging letter peeking out during opening */}
                  <motion.div
                    initial={false}
                    animate={
                      stage === 'opening'
                        ? { y: '-46%', scale: 0.96, opacity: 1 }
                        : { y: '2%', scale: 0.92, opacity: 0.96 }
                    }
                    transition={{ duration: 0.72, delay: 0.16, ease: [0.16, 1, 0.3, 1] }}
                    className="stationery-paper absolute inset-x-4 bottom-2 top-3 z-10 flex flex-col items-center rounded border border-[#c9a45c]/45 px-5 pt-5 shadow-md"
                  >
                    <p className="font-script text-xl text-[#6e1f34]/85 sm:text-2xl">
                      For my Nehuu
                    </p>
                    <div className="mt-2 h-px w-16 bg-[#c9a45c]/45" />
                    <div className="mt-3 flex w-full flex-col gap-2 opacity-40">
                      <div className="h-1 w-full rounded bg-[#8a6a64]/40" />
                      <div className="h-1 w-11/12 rounded bg-[#8a6a64]/35" />
                      <div className="h-1 w-4/5 rounded bg-[#8a6a64]/30" />
                    </div>
                  </motion.div>

                  {/* Left triangular side fold */}
                  <div
                    aria-hidden="true"
                    className="envelope-paper absolute inset-0 z-20 rounded-lg"
                    style={{ clipPath: 'polygon(0 0, 52% 55%, 0 100%)' }}
                  />
                  {/* Right triangular side fold */}
                  <div
                    aria-hidden="true"
                    className="envelope-paper absolute inset-0 z-20 rounded-lg brightness-[0.96]"
                    style={{ clipPath: 'polygon(100% 0, 48% 55%, 100% 100%)' }}
                  />
                  {/* Bottom triangular fold with gold trim */}
                  <div
                    aria-hidden="true"
                    className="envelope-paper absolute inset-0 z-20 rounded-lg shadow-inner brightness-[1.03]"
                    style={{ clipPath: 'polygon(0 100%, 50% 45%, 100% 100%)' }}
                  />

                  {/* Subtle gold hairline outline across envelope */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 z-20 rounded-lg border border-[#c9a45c]/65"
                  />

                  {/* Decorative watercolor floral accent tucked onto bottom-right corner */}
                  <img
                    src={ASSETS.blushFlorals}
                    alt=""
                    referrerPolicy="no-referrer"
                    aria-hidden="true"
                    className="floral-corner-mask pointer-events-none absolute -bottom-1 -right-1 z-20 h-24 w-24 object-cover opacity-80 mix-blend-multiply sm:h-28 sm:w-28"
                  />

                  {/* Top rotating 3D flap */}
                  <motion.div
                    initial={false}
                    animate={{ rotateX: stage === 'opening' ? 175 : 0 }}
                    transition={{ duration: 0.62, ease: [0.22, 1, 0.36, 1] }}
                    style={{ transformOrigin: 'top center' }}
                    className="preserve-3d absolute inset-0 z-30"
                  >
                    <div
                      className="envelope-paper backface-hidden absolute inset-0 rounded-t-lg border-t border-[#c9a45c]/75 shadow-sm"
                      style={{
                        clipPath: 'polygon(0 0, 100% 0, 50% 58%)',
                      }}
                    >
                      <svg
                        viewBox="0 0 360 236"
                        className="h-full w-full"
                        preserveAspectRatio="none"
                        aria-hidden="true"
                      >
                        <path
                          d="M 2 2 L 180 135 L 358 2"
                          fill="none"
                          stroke="#c9a45c"
                          strokeWidth="1.8"
                          strokeOpacity="0.65"
                        />
                      </svg>
                    </div>
                  </motion.div>

                  {/* Deep wine-red heart-shaped wax seal */}
                  <motion.div
                    initial={false}
                    animate={
                      stage === 'opening'
                        ? { scale: 1.4, opacity: 0, rotate: -14 }
                        : { scale: 1, opacity: 1, rotate: 0 }
                    }
                    transition={{ duration: 0.38, ease: 'easeOut' }}
                    className="absolute left-1/2 top-[52%] z-40 flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-[#c9a45c]/55 bg-gradient-to-br from-[#8f2d47] via-[#6e1f34] to-[#4e1424] shadow-[0_6px_18px_rgba(40,8,18,0.6),inset_0_2px_4px_rgba(242,205,214,0.3)] transition-transform duration-200 group-hover:scale-105"
                  >
                    <Heart className="h-6 w-6 fill-[#e6c687]/90 text-[#f6e3be] stroke-[1.2]" />
                  </motion.div>
                </div>
              </button>
            </div>

            {/* Decorative rose petals beneath envelope */}
            <div aria-hidden="true" className="mt-2 flex items-center justify-center gap-6 opacity-60">
              <span className="h-2.5 w-4 rotate-[-18deg] rounded-full bg-gradient-to-r from-[#d99ba8] to-[#8f2d47]/80" />
              <span className="h-2 w-3.5 rotate-[24deg] rounded-full bg-gradient-to-r from-[#f2cdd6] to-[#c7758b]" />
              <span className="h-2.5 w-4 rotate-[12deg] rounded-full bg-gradient-to-r from-[#e8a6b7] to-[#6e1f34]/80" />
            </div>

            {/* Tap instruction below envelope */}
            <p className="font-sans-ui mt-5 text-sm font-medium tracking-[0.02em] text-[#fbf5ed]/88">
              {SLIDE_2_COPY.belowEnvelope}
            </p>
          </motion.div>
        ) : (
          /* Opened Scrollable Stationery Letter */
          <motion.div
            key="letter-sheet"
            initial={{ opacity: 0, y: 28, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 18, scale: 0.96 }}
            transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
            className="relative flex w-full max-w-2xl flex-col items-center"
          >
            <article className="stationery-paper relative w-full overflow-hidden rounded-2xl border border-[#c9a45c]/55 text-[#362228] shadow-[0_24px_70px_rgba(0,0,0,0.6),0_0_40px_rgba(230,198,135,0.14)]">
              {/* Inner hairline border */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-2.5 rounded-xl border border-[#c9a45c]/32 sm:inset-3.5"
              />

              {/* Delicate watercolor floral corners */}
              <img
                src={ASSETS.blushFlorals}
                alt=""
                referrerPolicy="no-referrer"
                aria-hidden="true"
                className="floral-corner-mask pointer-events-none absolute -bottom-2 -right-2 h-32 w-32 object-cover opacity-75 mix-blend-multiply sm:h-40 sm:w-40"
              />
              <img
                src={ASSETS.blushFlorals}
                alt=""
                referrerPolicy="no-referrer"
                aria-hidden="true"
                className="floral-corner-mask pointer-events-none absolute -left-2 -top-2 h-28 w-28 rotate-180 object-cover opacity-65 mix-blend-multiply sm:h-36 sm:w-36"
              />

              {/* Scrollable letter body */}
              <div className="letter-scroll relative z-10 max-h-[60dvh] overflow-y-auto px-6 py-8 sm:max-h-[64dvh] sm:px-11 sm:py-10">
                <div className="mb-6 flex flex-col items-center text-center">
                  <p className="font-script text-3xl text-[#6e1f34] sm:text-4xl">
                    My Dearest Nehuu
                  </p>
                  <div className="mt-2 h-px w-20 bg-gradient-to-r from-transparent via-[#c9a45c]/70 to-transparent" />
                </div>

                {/* Exact verbatim letter content */}
                <div className="font-serif-story space-y-5 text-[18px] font-medium leading-[1.78] text-[#3a252b] sm:text-[20px]">
                  {SLIDE_2_COPY.paragraphs.map((paragraph, idx) => (
                    <p key={idx} className="whitespace-pre-wrap">
                      {paragraph}
                    </p>
                  ))}
                </div>

                {/* Closing signature */}
                <div className="mt-9 flex flex-col items-end pr-2 text-right">
                  <p className="font-script text-3xl text-[#6e1f34] sm:text-4xl">
                    {SLIDE_2_COPY.closing}
                  </p>
                  <Heart className="mt-2 h-5 w-5 fill-[#d99ba8] text-[#8f2d47]" />
                </div>
              </div>
            </article>

            {/* Post-letter actions */}
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={handleRefold}
                className="font-sans-ui flex min-h-[46px] items-center gap-2 rounded-full border border-[#fbf5ed]/20 bg-[#1a1024]/60 px-5 py-2.5 text-sm text-[#fbf5ed]/80 backdrop-blur-md transition-colors duration-200 hover:border-[#f2cdd6]/45 hover:text-[#fbf5ed] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e6c687]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Fold letter</span>
              </button>

              <motion.button
                type="button"
                onClick={onNextSlide}
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                className="font-sans-ui min-h-[46px] whitespace-nowrap rounded-full border border-[#e6c687]/65 bg-gradient-to-r from-[#6e1f34]/95 to-[#842942]/95 px-7 py-2.5 text-sm font-medium text-[#fbf5ed] shadow-[0_10px_28px_rgba(110,31,52,0.5)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e6c687]"
              >
                {SLIDE_2_COPY.cta}
              </motion.button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
