import { motion } from 'framer-motion';
import { Heart } from 'lucide-react';
import { SLIDE_1_COPY } from '../data/content';

interface SlideWelcomeProps {
  onOpenSurprise: () => void;
}

const FLOATING_HEARTS = [
  { x: '14%', y: '24%', size: 14, delay: 0, dur: 5.4, opacity: 0.55 },
  { x: '84%', y: '22%', size: 12, delay: 1.1, dur: 6.2, opacity: 0.48 },
  { x: '20%', y: '66%', size: 11, delay: 1.9, dur: 5.8, opacity: 0.45 },
  { x: '80%', y: '62%', size: 15, delay: 0.6, dur: 6.6, opacity: 0.52 },
  { x: '50%', y: '16%', size: 10, delay: 2.4, dur: 5.2, opacity: 0.4 },
];

export function SlideWelcome({ onOpenSurprise }: SlideWelcomeProps) {
  return (
    <section
      aria-label="A New Year Wish"
      className="relative flex min-h-dvh w-full flex-col items-center justify-center px-6 py-24 text-center"
    >
      {/* Subtle floating hearts around the greeting */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        {FLOATING_HEARTS.map((h, idx) => (
          <motion.div
            key={idx}
            initial={{ opacity: 0, y: 12 }}
            animate={{
              opacity: [h.opacity * 0.5, h.opacity, h.opacity * 0.5],
              y: [0, -14, 0],
              scale: [0.95, 1.08, 0.95],
            }}
            transition={{
              duration: h.dur,
              delay: h.delay,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
            style={{ left: h.x, top: h.y }}
            className="absolute"
          >
            <Heart
              style={{ width: h.size, height: h.size }}
              className="fill-[#f2cdd6]/70 text-[#e6c687]/70"
            />
          </motion.div>
        ))}
      </div>

      <div className="relative z-10 mx-auto flex max-w-3xl flex-col items-center">
        {/* Glowing romantic heart centerpiece */}
        <motion.div
          initial={{ opacity: 0, scale: 0.7 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
          className="relative mb-7 flex items-center justify-center sm:mb-9"
        >
          <div
            aria-hidden="true"
            className="absolute h-24 w-24 rounded-full bg-[#f2cdd6]/20 blur-2xl"
          />
          <Heart className="heart-pulse-glow relative h-11 w-11 fill-[#e8a6b7] text-[#f6d89c] stroke-[1.35] sm:h-13 sm:w-13" />
        </motion.div>

        {/* Subtle editorial year marker */}
        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
          className="font-serif-story mb-5 text-sm italic tracking-[0.2em] text-[#e6c687]/90 sm:text-base"
        >
          Welcome to 2027
        </motion.p>

        {/* Exact required greeting heading */}
        <motion.h1
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.0, delay: 0.28, ease: [0.16, 1, 0.3, 1] }}
          className="font-script text-balance leading-[1.2] text-[#fbf5ed]"
          style={{
            fontSize: 'clamp(2.85rem, 8.8vw, 5.4rem)',
            textShadow: '0 6px 30px rgba(242, 205, 214, 0.28)',
          }}
        >
          <span>{SLIDE_1_COPY.prefix}</span>
          <span
            className="text-champagne-blush inline-block px-1.5"
            style={{
              fontSize: '1.22em',
              filter: 'drop-shadow(0 4px 20px rgba(230, 198, 135, 0.38))',
            }}
          >
            {SLIDE_1_COPY.name}
          </span>
        </motion.h1>

        {/* Subtle decorative hairline divider */}
        <motion.div
          initial={{ scaleX: 0, opacity: 0 }}
          animate={{ scaleX: 1, opacity: 1 }}
          transition={{ duration: 0.9, delay: 0.55, ease: [0.16, 1, 0.3, 1] }}
          aria-hidden="true"
          className="my-7 flex items-center gap-3 sm:my-8"
        >
          <span className="h-px w-14 bg-gradient-to-r from-transparent to-[#e6c687]/65 sm:w-20" />
          <span className="h-1.5 w-1.5 rotate-45 bg-[#f2cdd6]/85" />
          <span className="h-px w-14 bg-gradient-to-l from-transparent to-[#e6c687]/65 sm:w-20" />
        </motion.div>

        {/* Exact required subtitle */}
        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.85, delay: 0.65, ease: [0.16, 1, 0.3, 1] }}
          className="font-serif-story max-w-md text-lg font-normal leading-relaxed text-[#f6ebe2]/90 sm:text-2xl"
        >
          {SLIDE_1_COPY.subtitle}
        </motion.p>

        {/* Primary CTA */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.85, delay: 0.88, ease: [0.16, 1, 0.3, 1] }}
          className="mt-10 sm:mt-12"
        >
          <motion.button
            type="button"
            onClick={onOpenSurprise}
            whileHover={{ scale: 1.03, y: -1 }}
            whileTap={{ scale: 0.97 }}
            className="font-sans-ui min-h-[50px] whitespace-nowrap rounded-full border border-[#e6c687]/65 bg-gradient-to-r from-[#6e1f34]/90 via-[#842942]/90 to-[#6e1f34]/90 px-8 py-3.5 text-[15px] font-medium tracking-[0.02em] text-[#fbf5ed] shadow-[0_12px_36px_rgba(110,31,52,0.5),0_0_24px_rgba(230,198,135,0.22)] transition-shadow duration-200 hover:shadow-[0_14px_42px_rgba(143,45,71,0.6),0_0_32px_rgba(230,198,135,0.34)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e6c687] focus-visible:ring-offset-2 focus-visible:ring-offset-[#120b18]"
          >
            {SLIDE_1_COPY.cta}
          </motion.button>
        </motion.div>
      </div>
    </section>
  );
}
