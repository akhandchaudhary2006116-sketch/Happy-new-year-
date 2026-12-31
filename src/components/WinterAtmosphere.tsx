import { useEffect, useRef } from 'react';
import { ASSETS } from '../data/content';

interface Particle {
  x: number;
  y: number;
  r: number;
  vx: number;
  vy: number;
  alpha: number;
  phase: number;
  kind: 'snow' | 'spark' | 'petal';
  rotation: number;
  rotSpeed: number;
}

const FAIRY_BULBS = [
  { x: 4, y: 20, color: '#f6d89c', delay: '0s' },
  { x: 11, y: 29, color: '#f2c4cf', delay: '0.7s' },
  { x: 18, y: 26, color: '#ffe6b8', delay: '1.4s' },
  { x: 25, y: 17, color: '#f6d89c', delay: '2.1s' },
  { x: 33, y: 28, color: '#d8c9ea', delay: '0.5s' },
  { x: 41, y: 31, color: '#ffe6b8', delay: '1.9s' },
  { x: 49, y: 21, color: '#f2c4cf', delay: '1.1s' },
  { x: 57, y: 28, color: '#f6d89c', delay: '2.6s' },
  { x: 65, y: 31, color: '#ffe6b8', delay: '0.3s' },
  { x: 73, y: 19, color: '#f2c4cf', delay: '1.7s' },
  { x: 81, y: 27, color: '#f6d89c', delay: '2.3s' },
  { x: 89, y: 29, color: '#d8c9ea', delay: '0.9s' },
  { x: 96, y: 19, color: '#ffe6b8', delay: '1.5s' },
];

export function WinterAtmosphere() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();

    const isMobile = width < 640;
    const snowCount = isMobile ? 38 : 64;
    const sparkCount = isMobile ? 10 : 18;
    const petalCount = isMobile ? 5 : 8;

    const particles: Particle[] = [];

    for (let i = 0; i < snowCount; i++) {
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        r: Math.random() * 2.2 + 0.7,
        vx: (Math.random() - 0.5) * 0.25,
        vy: Math.random() * 0.55 + 0.22,
        alpha: Math.random() * 0.52 + 0.18,
        phase: Math.random() * Math.PI * 2,
        kind: 'snow',
        rotation: 0,
        rotSpeed: 0,
      });
    }

    for (let i = 0; i < sparkCount; i++) {
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height * 0.85,
        r: Math.random() * 1.6 + 0.8,
        vx: 0,
        vy: -0.04,
        alpha: Math.random() * 0.45 + 0.18,
        phase: Math.random() * Math.PI * 2,
        kind: 'spark',
        rotation: 0,
        rotSpeed: 0,
      });
    }

    for (let i = 0; i < petalCount; i++) {
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        r: Math.random() * 4 + 3.5,
        vx: Math.random() * 0.35 + 0.08,
        vy: Math.random() * 0.45 + 0.28,
        alpha: Math.random() * 0.32 + 0.2,
        phase: Math.random() * Math.PI * 2,
        kind: 'petal',
        rotation: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.015,
      });
    }

    let rafId = 0;
    let time = 0;

    const renderFrame = () => {
      ctx.clearRect(0, 0, width, height);
      time += 0.012;

      for (const p of particles) {
        if (!prefersReduced) {
          p.x += p.vx + Math.sin(time + p.phase) * (p.kind === 'petal' ? 0.45 : 0.18);
          p.y += p.vy;
          p.rotation += p.rotSpeed;

          if (p.y > height + 16) {
            p.y = -14;
            p.x = Math.random() * width;
          } else if (p.y < -20) {
            p.y = height + 10;
            p.x = Math.random() * width;
          }
          if (p.x > width + 20) p.x = -16;
          if (p.x < -20) p.x = width + 16;
        }

        if (p.kind === 'snow') {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(251, 245, 237, ${p.alpha})`;
          ctx.fill();
        } else if (p.kind === 'spark') {
          const twinkle = 0.45 + 0.55 * Math.sin(time * 2.2 + p.phase);
          const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 3.4);
          grad.addColorStop(0, `rgba(246, 216, 156, ${p.alpha * twinkle})`);
          grad.addColorStop(1, 'rgba(246, 216, 156, 0)');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r * 3.4, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rotation);
          ctx.beginPath();
          ctx.ellipse(0, 0, p.r, p.r * 0.55, 0, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(234, 168, 184, ${p.alpha})`;
          ctx.fill();
          ctx.restore();
        }
      }

      if (!prefersReduced) {
        rafId = window.requestAnimationFrame(renderFrame);
      }
    };

    renderFrame();
    window.addEventListener('resize', resize);
    return () => {
      window.removeEventListener('resize', resize);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden="true">
      {/* Generated dreamy winter night backdrop */}
      <img
        src={ASSETS.winterBackdrop}
        alt=""
        referrerPolicy="no-referrer"
        className="h-full w-full object-cover object-bottom opacity-90"
      />

      {/* Atmospheric plum-to-rose vignette so typography always reads effortlessly */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 80% 60% at 50% 42%, rgba(28, 17, 36, 0.28) 0%, rgba(18, 11, 24, 0.62) 68%, rgba(13, 8, 19, 0.86) 100%)',
        }}
      />

      {/* Subtle warm moonlight glow near bottom center */}
      <div
        className="absolute inset-x-0 bottom-0 h-56 opacity-40"
        style={{
          background:
            'linear-gradient(to top, rgba(16, 10, 22, 0.88) 0%, rgba(44, 68, 59, 0.14) 45%, transparent 100%)',
        }}
      />

      {/* Delicate frosted pine corner sprigs */}
      <svg
        viewBox="0 0 220 140"
        className="absolute -left-6 top-0 h-28 w-44 opacity-50 sm:h-36 sm:w-56"
        fill="none"
      >
        <path d="M-8 10 Q 70 28 158 6" stroke="#2c443b" strokeWidth="3.5" strokeLinecap="round" />
        <path d="M12 14 L 2 44 M24 16 L 18 48 M42 19 L 30 50 M56 20 L 50 52 M72 19 L 62 49 M90 17 L 82 44 M108 14 L 104 38 M126 11 L 122 30 M142 8 L 138 22" stroke="#3f5d50" strokeWidth="2.4" strokeLinecap="round" />
        <path d="M14 13 L 34 38 M32 17 L 54 40 M50 19 L 74 41 M68 19 L 94 37 M88 17 L 112 32 M108 14 L 130 26" stroke="#fbf5ed" strokeOpacity="0.45" strokeWidth="1.2" strokeLinecap="round" />
        <circle cx="52" cy="48" r="3.5" fill="#8f2d47" opacity="0.85" />
        <circle cx="96" cy="36" r="2.8" fill="#e6c687" opacity="0.8" />
        <circle cx="24" cy="42" r="2.4" fill="#f2cdd6" opacity="0.7" />
      </svg>

      <svg
        viewBox="0 0 220 140"
        className="absolute -right-6 top-0 h-28 w-44 -scale-x-100 opacity-50 sm:h-36 sm:w-56"
        fill="none"
      >
        <path d="M-8 10 Q 70 28 158 6" stroke="#2c443b" strokeWidth="3.5" strokeLinecap="round" />
        <path d="M12 14 L 2 44 M24 16 L 18 48 M42 19 L 30 50 M56 20 L 50 52 M72 19 L 62 49 M90 17 L 82 44 M108 14 L 104 38 M126 11 L 122 30 M142 8 L 138 22" stroke="#3f5d50" strokeWidth="2.4" strokeLinecap="round" />
        <path d="M14 13 L 34 38 M32 17 L 54 40 M50 19 L 74 41 M68 19 L 94 37 M88 17 L 112 32 M108 14 L 130 26" stroke="#fbf5ed" strokeOpacity="0.45" strokeWidth="1.2" strokeLinecap="round" />
        <circle cx="52" cy="48" r="3.5" fill="#8f2d47" opacity="0.85" />
        <circle cx="96" cy="36" r="2.8" fill="#e6c687" opacity="0.8" />
        <circle cx="24" cy="42" r="2.4" fill="#f2cdd6" opacity="0.7" />
      </svg>

      {/* Warm Christmas fairy light string draped along the top edge */}
      <svg
        viewBox="0 0 100 44"
        preserveAspectRatio="none"
        className="absolute inset-x-0 top-0 h-11 w-full opacity-90 sm:h-14"
      >
        <defs>
          <filter id="bulbGlow" x="-150%" y="-150%" width="400%" height="400%">
            <feGaussianBlur stdDeviation="1.4" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        <path
          d="M 0 14 Q 12 36 25 16 Q 38 38 50 20 Q 62 38 75 18 Q 88 36 100 16"
          fill="none"
          stroke="rgba(230, 198, 135, 0.28)"
          strokeWidth="0.32"
        />
        {FAIRY_BULBS.map((bulb, i) => (
          <g key={i} filter="url(#bulbGlow)" className="fairy-glow" style={{ animationDelay: bulb.delay }}>
            <circle cx={bulb.x} cy={bulb.y} r="1.45" fill={bulb.color} opacity="0.28" />
            <circle cx={bulb.x} cy={bulb.y} r="0.58" fill={bulb.color} />
          </g>
        ))}
      </svg>

      {/* Snowfall, golden sparks & drifting rose petals canvas */}
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
    </div>
  );
}
