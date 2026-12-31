import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Heart, RotateCcw, Star } from 'lucide-react';
import { ASSETS, SLIDE_4_COPY } from '../data/content';

interface SlideSurpriseProps {
  onGiftOpen: () => void;
  onRestartAll: () => void;
}

const CONFETTI_BURST = Array.from({ length: 24 }, (_, i) => {
  const angle = (i / 24) * Math.PI * 2;
  const radius = 105 + (i % 4) * 38;
  return {
    id: i,
    x: Math.cos(angle) * radius,
    y: Math.sin(angle) * radius - 58,
    rotate: (i % 2 === 0 ? 1 : -1) * (40 + ((i * 23) % 120)),
    type: i % 3 === 0 ? 'heart' : i % 3 === 1 ? 'star' : 'ribbon',
    color:
      i % 4 === 0
        ? '#e6c687'
        : i % 4 === 1
          ? '#f2cdd6'
          : i % 4 === 2
            ? '#d99ba8'
            : '#fbf5ed',
    delay: (i % 5) * 0.035,
  };
});

export function SlideSurprise({ onGiftOpen, onRestartAll }: SlideSurpriseProps) {
  const [stage, setStage] = useState<'closed' | 'opening' | 'opened'>('closed');
  const [burstId, setBurstId] = useState(0);

  const handleOpenGift = () => {
    if (stage !== 'closed') return;
    setStage('opening');
    setBurstId((b) => b + 1);
    onGiftOpen();
    window.setTimeout(() => {
      setStage('opened');
    }, 950);
  };

  const handleReplay = () => {
    setStage('closed');
  };

  return (
    <section
      aria-label="A Little New Year Surprise"
      className="relative flex min-h-dvh w-full flex-col items-center justify-center px-4 pb-28 pt-20 text-center sm:px-6 sm:pt-22"
    >
      <div className="mx-auto flex w-full max-w-3xl flex-col items-center">
        {/* Heading & subtitle */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          className="mb-4 sm:mb-6"
        >
          <h2
            className="font-script text-balance text-[#fbf5ed]"
            style={{
              fontSize: 'clamp(2.25rem, 6.2vw, 3.7rem)',
              textShadow: '0 4px 26px rgba(242, 205, 214, 0.28)',
            }}
          >
            {SLIDE_4_COPY.heading}
          </h2>
          <p className="font-serif-story mt-1.5 text-lg italic text-[#f2cdd6]/90 sm:text-xl">
            {SLIDE_4_COPY.subtitle}
          </p>
        </motion.div>

        {/* Central Stage: Cute 3D-style winter figurine + Interactive Gift Box */}
        <div className="relative mt-2 flex w-full max-w-lg flex-col items-center">
          {/* Warm glowing spotlight underneath the gift & figurine */}
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute left-1/2 top-1/2 h-64 w-64 -translate-x-1/2 -translate-y-1/2 rounded-full blur-3xl transition-all duration-700 sm:h-80 sm:w-80 ${
              stage === 'opened'
                ? 'bg-[#e6c687]/32 scale-125'
                : 'bg-[#d99ba8]/18 scale-100'
            }`}
          />

          {/* Confetti, glowing hearts & stars burst */}
          <AnimatePresence>
            {stage !== 'closed' && (
              <div
                key={burstId}
                aria-hidden="true"
                className="pointer-events-none absolute left-1/2 top-[52%] z-30 -translate-x-1/2 -translate-y-1/2"
              >
                {CONFETTI_BURST.map((p) => (
                  <motion.div
                    key={p.id}
                    initial={{ x: 0, y: 0, opacity: 1, scale: 0.3, rotate: 0 }}
                    animate={{
                      x: p.x,
                      y: p.y,
                      opacity: [1, 1, 0],
                      scale: [0.4, 1.18, 0.85],
                      rotate: p.rotate,
                    }}
                    transition={{ duration: 1.35, delay: p.delay, ease: 'easeOut' }}
                    className="absolute"
                  >
                    {p.type === 'heart' ? (
                      <Heart
                        className="h-4 w-4"
                        style={{ fill: p.color, color: p.color }}
                      />
                    ) : p.type === 'star' ? (
                      <Star
                        className="h-3.5 w-3.5"
                        style={{ fill: p.color, color: p.color }}
                      />
                    ) : (
                      <span
                        className="block h-2.5 w-1.5 rounded-sm"
                        style={{ backgroundColor: p.color }}
                      />
                    )}
                  </motion.div>
                ))}
              </div>
            )}
          </AnimatePresence>

          {/* Figurine positioned gracefully above/behind gift box */}
          <motion.div
            animate={
              stage === 'opened'
                ? { y: -4, scale: 1.12 }
                : stage === 'opening'
                  ? { y: -12, scale: 1.06 }
                  : { y: [0, -5, 0], scale: 1 }
            }
            transition={
              stage === 'closed'
                ? { duration: 4.5, repeat: Infinity, ease: 'easeInOut' }
                : { duration: 0.65, ease: [0.16, 1, 0.3, 1] }
            }
            className="relative z-10 flex items-center justify-center"
          >
            <div className="relative h-44 w-44 sm:h-52 sm:w-52">
              <img
                src={stage === 'opened' ? ASSETS.figurineReveal : ASSETS.figurineShy}
                alt="Cute winter teddy figurine holding a surprise"
                referrerPolicy="no-referrer"
                className="figurine-mask h-full w-full object-contain drop-shadow-[0_12px_28px_rgba(0,0,0,0.5)]"
              />
            </div>
          </motion.div>

          {/* Interactive Gift Box (collapses slightly lower once opened to frame the note) */}
          <AnimatePresence mode="wait">
            {stage !== 'opened' ? (
              <motion.div
                key="gift-box"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 20, scale: 0.9 }}
                transition={{ duration: 0.45 }}
                className="relative z-20 -mt-10 flex flex-col items-center sm:-mt-12"
              >
                <motion.button
                  type="button"
                  onClick={handleOpenGift}
                  aria-label="Open your New Year gift box"
                  animate={
                    stage === 'opening'
                      ? { rotate: [0, -5, 6, -5, 4, 0], scale: [1, 1.04, 1.02] }
                      : {}
                  }
                  transition={{ duration: 0.55, ease: 'easeInOut' }}
                  whileHover={{ scale: 1.04 }}
                  whileTap={{ scale: 0.96 }}
                  className="group relative flex flex-col items-center rounded-2xl p-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e6c687] focus-visible:ring-offset-4 focus-visible:ring-offset-[#120b18]"
                >
                  {/* Warm glowing ground shadow */}
                  <div
                    aria-hidden="true"
                    className="absolute -bottom-1 h-6 w-48 rounded-full bg-[#e6c687]/35 blur-lg transition-opacity duration-300 group-hover:bg-[#f2cdd6]/45"
                  />

                  {/* Gift Box Lid + Oversized Champagne Gold Bow */}
                  <motion.div
                    initial={false}
                    animate={
                      stage === 'opening'
                        ? { y: -64, rotate: -18, opacity: 0, scale: 0.94 }
                        : { y: 0, rotate: 0, opacity: 1, scale: 1 }
                    }
                    transition={{ duration: 0.58, delay: 0.25, ease: [0.16, 1, 0.3, 1] }}
                    className="relative z-20 flex flex-col items-center"
                  >
                    {/* Sculpted Oversized Bow */}
                    <svg
                      viewBox="0 0 120 48"
                      className="-mb-2 h-11 w-28 drop-shadow-[0_4px_10px_rgba(0,0,0,0.4)]"
                      aria-hidden="true"
                    >
                      <defs>
                        <linearGradient id="goldRibbon" x1="0" y1="0" x2="1" y2="1">
                          <stop offset="0%" stopColor="#f8e3b3" />
                          <stop offset="50%" stopColor="#d8b26a" />
                          <stop offset="100%" stopColor="#a9803c" />
                        </linearGradient>
                      </defs>
                      {/* Left loop */}
                      <path
                        d="M58 34 C38 4, 8 10, 14 30 C18 42, 42 40, 58 34 Z"
                        fill="url(#goldRibbon)"
                        stroke="#f6e3be"
                        strokeWidth="0.9"
                      />
                      {/* Right loop */}
                      <path
                        d="M62 34 C82 4, 112 10, 106 30 C102 42, 78 40, 62 34 Z"
                        fill="url(#goldRibbon)"
                        stroke="#f6e3be"
                        strokeWidth="0.9"
                      />
                      {/* Knot */}
                      <rect
                        x="51"
                        y="24"
                        width="18"
                        height="16"
                        rx="6"
                        fill="url(#goldRibbon)"
                        stroke="#fbf5ed"
                        strokeWidth="0.8"
                      />
                    </svg>

                    {/* Velvet Lid */}
                    <div className="relative h-9 w-48 rounded-md border border-[#e6c687]/45 bg-gradient-to-b from-[#98314d] via-[#7c233b] to-[#63192e] shadow-[0_8px_18px_rgba(0,0,0,0.45)] sm:h-10 sm:w-52">
                      {/* Center vertical gold ribbon */}
                      <div className="absolute inset-y-0 left-1/2 w-7 -translate-x-1/2 bg-gradient-to-r from-[#b99047] via-[#f1d59a] to-[#b99047]" />
                    </div>
                  </motion.div>

                  {/* Gift Box Base */}
                  <div className="relative -mt-1 h-28 w-44 overflow-hidden rounded-b-lg border-x border-b border-[#e6c687]/40 bg-gradient-to-b from-[#7d243c] via-[#681c30] to-[#4c1222] shadow-[0_20px_44px_rgba(0,0,0,0.6)] sm:h-32 sm:w-48">
                    {/* Vertical champagne gold ribbon */}
                    <div className="absolute inset-y-0 left-1/2 w-7 -translate-x-1/2 bg-gradient-to-r from-[#b48b43] via-[#f0d397] to-[#b48b43]" />
                    {/* Horizontal champagne gold ribbon */}
                    <div className="absolute inset-x-0 top-1/2 h-5 -translate-y-1/2 bg-gradient-to-b from-[#f0d397] via-[#d3aa5d] to-[#a9803c] opacity-95" />
                    {/* Small delicate heart accents */}
                    <Heart className="absolute left-5 top-4 h-3.5 w-3.5 fill-[#f2cdd6]/70 text-[#f2cdd6]/80" />
                    <Heart className="absolute bottom-4 right-5 h-3.5 w-3.5 fill-[#f2cdd6]/70 text-[#f2cdd6]/80" />
                  </div>
                </motion.button>

                <p className="font-sans-ui mt-6 text-sm font-medium tracking-[0.02em] text-[#fbf5ed]/90">
                  {SLIDE_4_COPY.instruction}
                </p>
              </motion.div>
            ) : (
              /* Revealed Keepsake Note + Final Emotional Closing */
              <motion.div
                key="revealed-note"
                initial={{ opacity: 0, y: 24, scale: 0.92 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.72, ease: [0.16, 1, 0.3, 1] }}
                className="relative z-20 -mt-5 flex w-full max-w-lg flex-col items-center"
              >
                <div className="stationery-paper relative w-full overflow-hidden rounded-2xl border border-[#c9a45c]/65 px-6 py-7 text-[#3b242b] shadow-[0_22px_60px_rgba(0,0,0,0.6),0_0_40px_rgba(230,198,135,0.2)] sm:px-9 sm:py-8">
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-2.5 rounded-xl border border-[#c9a45c]/32"
                  />
                  <img
                    src={ASSETS.blushFlorals}
                    alt=""
                    referrerPolicy="no-referrer"
                    aria-hidden="true"
                    className="floral-corner-mask pointer-events-none absolute -bottom-2 -right-2 h-24 w-24 object-cover opacity-70 mix-blend-multiply sm:h-28 sm:w-28"
                  />

                  <p className="font-script mb-2 text-2xl text-[#6e1f34] sm:text-3xl">
                    Your Surprise Note
                  </p>
                  <div className="mx-auto mb-4 h-px w-16 bg-[#c9a45c]/55" />

                  {/* Exact verbatim surprise note */}
                  <p className="font-serif-story relative z-10 text-xl font-medium leading-[1.68] text-[#3a2229] sm:text-[22px]">
                    {SLIDE_4_COPY.note}
                  </p>
                </div>

                {/* Final heartfelt closing */}
                <motion.div
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.8, delay: 0.35, ease: [0.16, 1, 0.3, 1] }}
                  className="mt-8 flex flex-col items-center"
                >
                  <p className="font-serif-story max-w-md text-lg leading-relaxed text-[#f6ebe2]/92 sm:text-xl">
                    {SLIDE_4_COPY.closingPrimary}
                  </p>
                  <p
                    className="font-script text-champagne-blush mt-3"
                    style={{ fontSize: 'clamp(2.1rem, 5.5vw, 3rem)' }}
                  >
                    {SLIDE_4_COPY.closingSecondary}
                  </p>
                  <Heart className="heart-pulse-glow mt-3 h-7 w-7 fill-[#e8a6b7] text-[#f6d89c]" />

                  <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
                    <button
                      type="button"
                      onClick={handleReplay}
                      className="font-sans-ui flex min-h-[44px] items-center gap-2 rounded-full border border-[#fbf5ed]/20 bg-[#1a1024]/60 px-5 py-2 text-xs font-medium text-[#fbf5ed]/85 backdrop-blur-md transition-colors hover:border-[#e6c687]/55 hover:text-[#e6c687]"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      <span>Open gift again</span>
                    </button>
                    <button
                      type="button"
                      onClick={onRestartAll}
                      className="font-sans-ui flex min-h-[44px] items-center gap-2 rounded-full border border-[#e6c687]/55 bg-[#6e1f34]/80 px-5 py-2 text-xs font-medium text-[#fbf5ed] transition-colors hover:bg-[#842942]"
                    >
                      <span>Back to beginning</span>
                    </button>
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
