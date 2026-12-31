import { ChangeEvent, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Flower2, Heart, ImagePlus, Trash2, X } from 'lucide-react';
import { SLIDE_3_COPY } from '../data/content';
import { MEMORY_SLOTS, MemorySlot } from '../data/memories';
import {
  deleteMemoryPhoto,
  loadAllMemoryPhotos,
  readFileAsDataUrl,
  saveMemoryPhoto,
} from '../utils/photoStore';
import {
  clearRemoteMemory,
  fetchRemoteMemories,
  isSafeImageUrl,
  RemoteMemoryRow,
  uploadMemoryToSupabase,
  validateImageFile,
} from '../utils/supabaseMemories';

interface SlideMemoriesProps {
  onNextSlide: () => void;
  onLightboxChange: (isOpen: boolean) => void;
}

const ACCENT_STYLES: Record<MemorySlot['accent'], { bg: string; icon: string; frameGlow: string }> = {
  rose: {
    bg: 'from-[#f4dce1] via-[#ecd0d8] to-[#e4bec8]',
    icon: 'text-[#8f2d47]/55',
    frameGlow: 'hover:shadow-[0_18px_40px_rgba(242,205,214,0.22)]',
  },
  gold: {
    bg: 'from-[#f6ecd9] via-[#eee0c4] to-[#e6d3b0]',
    icon: 'text-[#a17d3b]/60',
    frameGlow: 'hover:shadow-[0_18px_40px_rgba(230,198,135,0.22)]',
  },
  pine: {
    bg: 'from-[#dfe8e4] via-[#d2e0da] to-[#c3d5ce]',
    icon: 'text-[#2c443b]/55',
    frameGlow: 'hover:shadow-[0_18px_40px_rgba(182,212,199,0.2)]',
  },
  lavender: {
    bg: 'from-[#eae4f2] via-[#ded6ea] to-[#d2c7e2]',
    icon: 'text-[#6c5884]/55',
    frameGlow: 'hover:shadow-[0_18px_40px_rgba(200,185,220,0.22)]',
  },
};

export function SlideMemories({ onNextSlide, onLightboxChange }: SlideMemoriesProps) {
  const [localPhotos, setLocalPhotos] = useState<Record<string, string>>({});
  const [remoteMemories, setRemoteMemories] = useState<Record<string, RemoteMemoryRow>>({});
  const [isUploading, setIsUploading] = useState(false);
  const [uploadMessage, setUploadMessage] = useState<string | null>(null);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [uploadTargetId, setUploadTargetId] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    let mounted = true;
    loadAllMemoryPhotos()
      .then((stored) => {
        if (mounted) setLocalPhotos(stored);
      })
      .catch(() => {});
    fetchRemoteMemories()
      .then((rows) => {
        if (mounted && Object.keys(rows).length > 0) {
          setRemoteMemories(rows);
        }
      })
      .catch(() => {});
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    onLightboxChange(activeIndex !== null);
  }, [activeIndex, onLightboxChange]);

  useEffect(() => {
    if (activeIndex === null) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveIndex(null);
      if (e.key === 'ArrowRight') {
        setActiveIndex((prev) => (prev === null ? null : (prev + 1) % MEMORY_SLOTS.length));
      }
      if (e.key === 'ArrowLeft') {
        setActiveIndex((prev) =>
          prev === null ? null : (prev - 1 + MEMORY_SLOTS.length) % MEMORY_SLOTS.length,
        );
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [activeIndex]);

  const getSlotSrc = (slot: MemorySlot) => {
    const remoteUrl = remoteMemories[slot.id]?.image_url;
    if (isSafeImageUrl(remoteUrl)) return remoteUrl;
    return localPhotos[slot.id] ?? slot.src;
  };

  const getSlotCaption = (slot: MemorySlot) =>
    remoteMemories[slot.id]?.caption || slot.caption;

  const triggerUpload = (slotId: string) => {
    setUploadMessage(null);
    setUploadTargetId(slotId);
    fileInputRef.current?.click();
  };

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !uploadTargetId) return;

    const validationError = validateImageFile(file);
    if (validationError) {
      setUploadMessage(validationError);
      setUploadTargetId(null);
      return;
    }

    const slot = MEMORY_SLOTS.find((item) => item.id === uploadTargetId);
    if (!slot) {
      setUploadTargetId(null);
      return;
    }

    setIsUploading(true);
    setUploadMessage(null);
    try {
      const uploadedRow = await uploadMemoryToSupabase(slot, file);
      if (uploadedRow) {
        setRemoteMemories((prev) => ({ ...prev, [slot.id]: uploadedRow }));
        setLocalPhotos((prev) => {
          const next = { ...prev };
          delete next[slot.id];
          return next;
        });
        await deleteMemoryPhoto(slot.id).catch(() => {});
      } else {
        const dataUrl = await readFileAsDataUrl(file);
        setLocalPhotos((prev) => ({ ...prev, [slot.id]: dataUrl }));
        await saveMemoryPhoto(slot.id, dataUrl);
        setUploadMessage('Saved on this device. Run schema.sql in Supabase to sync online.');
      }
    } catch {
      try {
        const dataUrl = await readFileAsDataUrl(file);
        setLocalPhotos((prev) => ({ ...prev, [slot.id]: dataUrl }));
        await saveMemoryPhoto(slot.id, dataUrl);
        setUploadMessage('Saved on this device. Run schema.sql in Supabase to sync online.');
      } catch {
        setUploadMessage('Could not load that image. Please try another file.');
      }
    } finally {
      setIsUploading(false);
      setUploadTargetId(null);
    }
  };

  const handleRemovePhotoOverride = async (slotId: string) => {
    const remoteRow = remoteMemories[slotId];
    if (remoteRow?.storage_path) {
      await clearRemoteMemory(slotId, remoteRow.storage_path);
      setRemoteMemories((prev) => {
        const next = { ...prev };
        if (next[slotId]) {
          next[slotId] = { ...next[slotId], image_url: null, storage_path: null };
        }
        return next;
      });
    }
    setLocalPhotos((prev) => {
      const next = { ...prev };
      delete next[slotId];
      return next;
    });
    try {
      await deleteMemoryPhoto(slotId);
    } catch {
      // Ignore deletion errors
    }
    setUploadMessage(null);
  };

  const activeSlot = activeIndex !== null ? MEMORY_SLOTS[activeIndex] : null;
  const activeSrc = activeSlot ? getSlotSrc(activeSlot) : null;
  const activeCaption = activeSlot ? getSlotCaption(activeSlot) : '';
  const hasCustomOverride = activeSlot
    ? Boolean(localPhotos[activeSlot.id] || remoteMemories[activeSlot.id]?.storage_path)
    : false;

  return (
    <section
      aria-label="Our Little Memories"
      className="relative min-h-dvh w-full px-4 pb-28 pt-20 sm:px-8 sm:pb-32 sm:pt-24"
    >
      {/* Hidden independent file picker */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileChange}
        className="sr-only"
        aria-label="Choose memory photo"
      />

      <div className="mx-auto max-w-6xl">
        {/* Heading block */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          className="mb-10 text-center sm:mb-14"
        >
          <h2
            className="font-script text-[#fbf5ed]"
            style={{
              fontSize: 'clamp(2.55rem, 6.5vw, 4.1rem)',
              textShadow: '0 4px 24px rgba(242, 205, 214, 0.25)',
            }}
          >
            {SLIDE_3_COPY.heading}
          </h2>
          <p className="font-serif-story mx-auto mt-2 max-w-lg text-lg text-[#f2cdd6]/90 sm:text-xl">
            {SLIDE_3_COPY.subtitle}
          </p>
          <div className="mx-auto mt-5 flex items-center justify-center gap-3" aria-hidden="true">
            <span className="h-px w-12 bg-gradient-to-r from-transparent to-[#e6c687]/55" />
            <Heart className="h-3.5 w-3.5 fill-[#e8a6b7]/70 text-[#e6c687]/80" />
            <span className="h-px w-12 bg-gradient-to-l from-transparent to-[#e6c687]/55" />
          </div>
        </motion.div>

        {/* 27 Polaroid Scrapbook Frames */}
        <div className="grid grid-cols-2 gap-3.5 sm:gap-6 md:grid-cols-3 lg:grid-cols-4">
          {MEMORY_SLOTS.map((slot, index) => {
            const src = getSlotSrc(slot);
            const accent = ACCENT_STYLES[slot.accent];
            return (
              <motion.div
                key={slot.id}
                initial={{ opacity: 0, y: 24, rotate: slot.tiltDeg * 1.4 }}
                animate={{ opacity: 1, y: 0, rotate: slot.tiltDeg }}
                transition={{
                  duration: 0.58,
                  delay: Math.min(index * 0.045, 0.65),
                  ease: [0.16, 1, 0.3, 1],
                }}
                whileHover={{ scale: 1.035, rotate: 0, zIndex: 10 }}
                className="relative"
              >
                <div
                  className={slot.floatEnabled ? 'float-gentle' : undefined}
                  style={slot.floatEnabled ? { animationDelay: `${slot.floatDelay}s` } : undefined}
                >
                  <button
                    type="button"
                    onClick={() => setActiveIndex(index)}
                    aria-label={`View ${slot.label}: ${slot.caption}`}
                    className={`group stationery-paper relative flex w-full flex-col rounded-md border border-[#c9a45c]/50 p-2 pb-4 text-left shadow-[0_14px_32px_rgba(0,0,0,0.42)] transition-shadow duration-300 sm:p-2.5 sm:pb-5 ${accent.frameGlow} focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e6c687]`}
                  >
                    {/* Tiny delicate corner tape / pin accent */}
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute -top-2 left-1/2 h-3.5 w-10 -translate-x-1/2 rounded-[2px] border border-[#e6c687]/35 bg-[#f2cdd6]/45 backdrop-blur-sm"
                    />

                    {/* Independent photo area */}
                    <div className="relative aspect-[4/5] w-full overflow-hidden rounded-[3px] border border-[#c9a45c]/25 bg-[#eee3d7]">
                      {src ? (
                        <img
                          src={src}
                          alt={`${slot.label} — ${slot.caption}`}
                          loading="lazy"
                          referrerPolicy="no-referrer"
                          className="h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
                        />
                      ) : (
                        <div
                          className={`flex h-full w-full flex-col items-center justify-center bg-gradient-to-br ${accent.bg} px-2 text-center`}
                        >
                          <Flower2
                            className={`mb-2 h-6 w-6 stroke-[1.3] sm:h-7 sm:w-7 ${accent.icon}`}
                          />
                          <span className="font-serif-story text-lg font-medium tracking-[0.04em] text-[#4e343a] sm:text-xl">
                            {slot.label}
                          </span>
                          <span className="font-sans-ui mt-1 text-[10px] tracking-[0.04em] text-[#6d4c53]/75 sm:text-[11px]">
                            Tap to view / add
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Polaroid bottom caption strip */}
                    <div className="mt-2.5 flex items-center justify-between gap-1.5 px-0.5 sm:mt-3">
                      <span className="font-serif-story truncate text-[13px] italic text-[#4a3037] sm:text-[15px]">
                        {slot.label}
                      </span>
                      <Heart
                        aria-hidden="true"
                        className="h-3 w-3 shrink-0 fill-[#d99ba8]/70 text-[#8f2d47]/70"
                      />
                    </div>
                  </button>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Closing note & CTA */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.35, ease: [0.16, 1, 0.3, 1] }}
          className="mt-14 flex flex-col items-center text-center sm:mt-16"
        >
          <p className="font-serif-story max-w-xl text-xl italic leading-relaxed text-[#f6ebe2]/92 sm:text-2xl">
            {SLIDE_3_COPY.closing}
          </p>

          <motion.button
            type="button"
            onClick={onNextSlide}
            whileHover={{ scale: 1.03, y: -1 }}
            whileTap={{ scale: 0.97 }}
            className="font-sans-ui mt-7 min-h-[50px] whitespace-nowrap rounded-full border border-[#e6c687]/65 bg-gradient-to-r from-[#6e1f34]/95 via-[#842942]/95 to-[#6e1f34]/95 px-8 py-3.5 text-[15px] font-medium text-[#fbf5ed] shadow-[0_12px_34px_rgba(110,31,52,0.5),0_0_24px_rgba(230,198,135,0.2)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e6c687]"
          >
            {SLIDE_3_COPY.cta}
          </motion.button>
        </motion.div>
      </div>

      {/* Full-screen Lightbox */}
      <AnimatePresence>
        {activeSlot && activeIndex !== null && (
          <motion.div
            key="lightbox"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            role="dialog"
            aria-modal="true"
            aria-label={`${activeSlot.label} preview`}
            className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#0d0713]/92 p-4 backdrop-blur-md sm:p-8"
            onClick={() => setActiveIndex(null)}
          >
            {/* Top close bar */}
            <div
              className="absolute inset-x-0 top-0 flex items-center justify-between px-4 py-4 sm:px-8"
              onClick={(e) => e.stopPropagation()}
            >
              <span className="font-sans-ui tabular-nums text-xs tracking-[0.08em] text-[#e6c687]/90 sm:text-sm">
                {activeSlot.label} / {MEMORY_SLOTS.length}
              </span>
              <button
                type="button"
                onClick={() => setActiveIndex(null)}
                aria-label="Close photo viewer"
                className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-[#fbf5ed]/20 bg-[#1c1226]/75 text-[#fbf5ed] transition-colors hover:border-[#e6c687] hover:text-[#e6c687] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e6c687]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Lightbox frame */}
            <div
              className="relative flex max-h-[82dvh] w-full max-w-3xl items-center justify-center gap-2 sm:gap-5"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={() =>
                  setActiveIndex((activeIndex - 1 + MEMORY_SLOTS.length) % MEMORY_SLOTS.length)
                }
                aria-label="Previous photo"
                className="flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-full border border-[#fbf5ed]/20 bg-[#1c1226]/75 text-[#fbf5ed] transition-colors hover:border-[#e6c687] hover:text-[#e6c687] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e6c687]"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>

              <motion.div
                key={activeSlot.id}
                initial={{ opacity: 0, scale: 0.94 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.94 }}
                transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                className="stationery-paper flex max-h-[78dvh] w-full flex-col overflow-hidden rounded-xl border border-[#c9a45c]/60 p-3 shadow-2xl sm:p-4"
              >
                <div className="relative flex min-h-[260px] w-full flex-1 items-center justify-center overflow-hidden rounded-lg bg-[#efe4d6] sm:min-h-[380px]">
                  {activeSrc ? (
                    <img
                      src={activeSrc}
                      alt={`${activeSlot.label} — ${activeSlot.caption}`}
                      referrerPolicy="no-referrer"
                      className="max-h-[58dvh] w-auto max-w-full object-contain"
                    />
                  ) : (
                    <div
                      className={`flex h-full min-h-[260px] w-full flex-col items-center justify-center bg-gradient-to-br ${ACCENT_STYLES[activeSlot.accent].bg} p-6 text-center sm:min-h-[360px]`}
                    >
                      <Flower2 className="mb-3 h-10 w-10 text-[#6e1f34]/50 stroke-[1.2]" />
                      <p className="font-script text-4xl text-[#5c2132]">{activeSlot.label}</p>
                      <p className="font-serif-story mt-2 max-w-xs text-base text-[#5b3d44]/85">
                        This frame is ready for your personal photograph.
                      </p>
                    </div>
                  )}
                </div>

                {/* Caption & photo picker controls */}
                <div className="mt-3 flex flex-wrap items-center justify-between gap-3 px-1">
                  <div className="min-w-0">
                    <p className="font-serif-story truncate text-lg italic text-[#3d252c]">
                      {activeCaption}
                    </p>
                    {uploadMessage && (
                      <p className="font-sans-ui mt-0.5 text-xs text-[#8f2d47]">
                        {uploadMessage}
                      </p>
                    )}
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    {hasCustomOverride && (
                      <button
                        type="button"
                        disabled={isUploading}
                        onClick={() => handleRemovePhotoOverride(activeSlot.id)}
                        className="font-sans-ui flex min-h-[40px] items-center gap-1.5 rounded-full border border-[#8f2d47]/25 px-3 py-1.5 text-xs font-medium text-[#6e1f34] transition-colors hover:bg-[#8f2d47]/10 disabled:opacity-50"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        <span>Remove</span>
                      </button>
                    )}
                    <button
                      type="button"
                      disabled={isUploading}
                      onClick={() => triggerUpload(activeSlot.id)}
                      className="font-sans-ui flex min-h-[40px] items-center gap-1.5 rounded-full bg-[#6e1f34] px-4 py-1.5 text-xs font-medium text-[#fbf5ed] transition-colors hover:bg-[#842942] disabled:opacity-60"
                    >
                      <ImagePlus className="h-3.5 w-3.5" />
                      <span>{isUploading ? 'Saving…' : activeSrc ? 'Replace photo' : 'Add photo'}</span>
                    </button>
                  </div>
                </div>
              </motion.div>

              <button
                type="button"
                onClick={() => setActiveIndex((activeIndex + 1) % MEMORY_SLOTS.length)}
                aria-label="Next photo"
                className="flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-full border border-[#fbf5ed]/20 bg-[#1c1226]/75 text-[#fbf5ed] transition-colors hover:border-[#e6c687] hover:text-[#e6c687] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e6c687]"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
