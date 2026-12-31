import { ChevronLeft, ChevronRight, Home, Music, VolumeX } from 'lucide-react';
import { CHAPTERS } from '../data/content';

interface TopBarProps {
  currentSlide: number;
  musicEnabled: boolean;
  onToggleMusic: () => void;
  onGoHome: () => void;
  onSelectSlide: (index: number) => void;
}

export function TopBar({
  currentSlide,
  musicEnabled,
  onToggleMusic,
  onGoHome,
  onSelectSlide,
}: TopBarProps) {
  const chapter = CHAPTERS[currentSlide];

  return (
    <header className="pt-safe-nav fixed inset-x-0 top-0 z-30 flex h-14 items-center justify-between gap-4 px-4 sm:h-16 sm:px-8">
      {/* Chapter indicator */}
      <div className="min-w-0 shrink">
        <p className="font-sans-ui truncate text-[12px] font-medium tracking-[0.04em] text-[#fbf5ed]/85 sm:text-[13px]">
          <span className="tabular-nums text-[#e6c687]">{chapter.number}</span>
          <span className="mx-2 text-[#e6c687]/45">—</span>
          <span>{chapter.label}</span>
        </p>
      </div>

      {/* Desktop chapter jumps */}
      <nav
        aria-label="Chapters"
        className="hidden items-center gap-6 md:flex"
      >
        {CHAPTERS.map((item) => {
          const active = item.index === currentSlide;
          return (
            <button
              key={item.number}
              type="button"
              onClick={() => onSelectSlide(item.index)}
              className={`font-sans-ui whitespace-nowrap shrink-0 pb-0.5 text-xs transition-colors duration-200 ${
                active
                  ? 'border-b border-[#e6c687] text-[#fbf5ed]'
                  : 'border-b border-transparent text-[#fbf5ed]/55 hover:text-[#f2cdd6]'
              }`}
            >
              {item.shortLabel}
            </button>
          );
        })}
      </nav>

      {/* Right actions: Home (when past slide 1) + Music toggle */}
      <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
        {currentSlide > 0 && (
          <button
            type="button"
            onClick={onGoHome}
            aria-label="Back to beginning"
            title="Back to beginning"
            className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-full border border-[#fbf5ed]/15 bg-[#1a1024]/55 text-[#fbf5ed]/80 backdrop-blur-md transition-colors duration-200 hover:border-[#e6c687]/50 hover:text-[#e6c687] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e6c687]"
          >
            <Home className="h-4 w-4" />
          </button>
        )}

        <button
          type="button"
          onClick={onToggleMusic}
          aria-pressed={musicEnabled}
          aria-label={musicEnabled ? 'Turn music off' : 'Turn music on'}
          title={musicEnabled ? 'Turn music off' : 'Play gentle winter music'}
          className={`flex min-h-[40px] items-center gap-1.5 rounded-full border px-3 text-xs backdrop-blur-md transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e6c687] whitespace-nowrap shrink-0 ${
            musicEnabled
              ? 'border-[#e6c687]/60 bg-[#6e1f34]/55 text-[#fbf5ed]'
              : 'border-[#fbf5ed]/15 bg-[#1a1024]/55 text-[#fbf5ed]/75 hover:border-[#f2cdd6]/40 hover:text-[#fbf5ed]'
          }`}
        >
          {musicEnabled ? (
            <Music className="h-3.5 w-3.5 text-[#e6c687]" />
          ) : (
            <VolumeX className="h-3.5 w-3.5 text-[#fbf5ed]/70" />
          )}
          <span className="hidden sm:inline">{musicEnabled ? 'Music On' : 'Music Off'}</span>
        </button>
      </div>
    </header>
  );
}

interface BottomNavProps {
  currentSlide: number;
  totalSlides: number;
  onPrev: () => void;
  onNext: () => void;
  onSelectSlide: (index: number) => void;
}

export function BottomNav({
  currentSlide,
  totalSlides,
  onPrev,
  onNext,
  onSelectSlide,
}: BottomNavProps) {
  const isFirst = currentSlide === 0;
  const isLast = currentSlide === totalSlides - 1;

  return (
    <nav
      aria-label="Slide navigation"
      className="pb-safe-nav fixed inset-x-0 bottom-0 z-30 flex items-center justify-center px-4"
    >
      <div className="flex items-center gap-3 rounded-full border border-[#fbf5ed]/12 bg-[#160d20]/70 px-2.5 py-1.5 shadow-[0_8px_32px_rgba(0,0,0,0.45)] backdrop-blur-md">
        <button
          type="button"
          onClick={onPrev}
          disabled={isFirst}
          aria-label="Previous slide"
          className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-full text-[#fbf5ed]/85 transition-colors duration-200 hover:bg-[#fbf5ed]/10 hover:text-[#e6c687] disabled:cursor-not-allowed disabled:opacity-30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e6c687]"
        >
          <ChevronLeft className="h-4.5 w-4.5" />
        </button>

        <div className="flex items-center gap-2 px-1" role="tablist" aria-label="Chapter progress">
          {CHAPTERS.map((chapter) => {
            const active = chapter.index === currentSlide;
            return (
              <button
                key={chapter.number}
                type="button"
                role="tab"
                aria-selected={active}
                aria-label={`Go to ${chapter.number} ${chapter.label}`}
                onClick={() => onSelectSlide(chapter.index)}
                className="flex min-h-[36px] items-center justify-center px-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e6c687] rounded-full"
              >
                <span
                  className={`block h-1.5 rounded-full transition-all duration-300 ${
                    active
                      ? 'w-7 bg-gradient-to-r from-[#f2cdd6] to-[#e6c687]'
                      : 'w-1.5 bg-[#fbf5ed]/30 hover:bg-[#f2cdd6]/65'
                  }`}
                />
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={onNext}
          disabled={isLast}
          aria-label="Next slide"
          className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-full text-[#fbf5ed]/85 transition-colors duration-200 hover:bg-[#fbf5ed]/10 hover:text-[#e6c687] disabled:cursor-not-allowed disabled:opacity-30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e6c687]"
        >
          <ChevronRight className="h-4.5 w-4.5" />
        </button>
      </div>
    </nav>
  );
}
