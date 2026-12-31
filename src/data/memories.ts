/**
 * 27 Independent Memory Photo Slots (Photo 01 – Photo 27)
 *
 * HOW TO REPLACE WITH YOUR OWN PHOTOS:
 * 1. Put your photos inside `/src/assets/memories/`
 * 2. Update the `src` field below for each photo, and optionally customize each `caption`!
 *
 * Each frame can also be replaced directly in the browser (uploads sync to Supabase Storage
 * when schema.sql has been executed, with automatic local IndexedDB fallback).
 */

export interface MemorySlot {
  id: string;
  number: string;
  label: string;
  /** Independent image URL or path for this photo. Leave `null` to show its placeholder frame. */
  src: string | null;
  caption: string;
  tiltDeg: number;
  floatEnabled: boolean;
  floatDelay: number;
  accent: 'rose' | 'gold' | 'pine' | 'lavender';
}

export const MEMORY_SLOTS: MemorySlot[] = [
  { id: 'photo-01', number: '01', label: 'Photo 01', src: '/src/assets/memories/IMG_5235_Original.jpeg', caption: 'A moment I still smile about', tiltDeg: -1.8, floatEnabled: true, floatDelay: 0, accent: 'rose' },
  { id: 'photo-02', number: '02', label: 'Photo 02', src: '/src/assets/memories/IMG_5229_Original.jpeg', caption: 'Right where my heart feels home', tiltDeg: 1.5, floatEnabled: false, floatDelay: 0.4, accent: 'gold' },
  { id: 'photo-03', number: '03', label: 'Photo 03', src: '/src/assets/memories/IMG_5173_Original.jpeg', caption: 'My favourite kind of peace', tiltDeg: -1.1, floatEnabled: false, floatDelay: 0.8, accent: 'pine' },
  { id: 'photo-04', number: '04', label: 'Photo 04', src: '/src/assets/memories/IMG_4987_Original.jpeg', caption: 'Laughter I wish I could replay', tiltDeg: 2.0, floatEnabled: true, floatDelay: 1.2, accent: 'lavender' },
  { id: 'photo-05', number: '05', label: 'Photo 05', src: '/src/assets/memories/IMG_4787_Original.jpeg', caption: 'Soft light and your smile', tiltDeg: 1.2, floatEnabled: false, floatDelay: 0.6, accent: 'gold' },
  { id: 'photo-06', number: '06', label: 'Photo 06', src: '/src/assets/memories/IMG_4785_Original.png', caption: 'Us being our silly selves', tiltDeg: -2.0, floatEnabled: true, floatDelay: 1.6, accent: 'rose' },
  { id: 'photo-07', number: '07', label: 'Photo 07', src: '/src/assets/memories/IMG_4781_Original.jpeg', caption: 'One of my prettiest memories', tiltDeg: 1.6, floatEnabled: false, floatDelay: 1.0, accent: 'lavender' },
  { id: 'photo-08', number: '08', label: 'Photo 08', src: '/src/assets/memories/IMG_4760_Original.jpeg', caption: 'Forever grateful for this day', tiltDeg: -1.4, floatEnabled: false, floatDelay: 0.2, accent: 'pine' },
  { id: 'photo-09', number: '09', label: 'Photo 09', src: '/src/assets/memories/IMG_4759_Original.jpeg', caption: 'Hands held, hearts full', tiltDeg: -1.5, floatEnabled: false, floatDelay: 1.4, accent: 'pine' },
  { id: 'photo-10', number: '10', label: 'Photo 10', src: '/src/assets/memories/IMG_4745_Original.jpeg', caption: 'Warmest memory of the year', tiltDeg: -1.9, floatEnabled: false, floatDelay: 0.5, accent: 'gold' },
  { id: 'photo-11', number: '11', label: 'Photo 11', src: '/src/assets/memories/IMG_4734_Original.jpeg', caption: 'Still my favourite person', tiltDeg: 1.3, floatEnabled: false, floatDelay: 1.8, accent: 'lavender' },
  { id: 'photo-12', number: '12', label: 'Photo 12', src: '/src/assets/memories/IMG_4667_Original.jpeg', caption: 'Sunshine on a quiet day', tiltDeg: 1.7, floatEnabled: true, floatDelay: 0.3, accent: 'gold' },
  { id: 'photo-13', number: '13', label: 'Photo 13', src: '/src/assets/memories/IMG_4588_Original.jpeg', caption: 'Saved in my heart forever', tiltDeg: 1.9, floatEnabled: false, floatDelay: 1.5, accent: 'pine' },
  { id: 'photo-14', number: '14', label: 'Photo 14', src: '/src/assets/memories/IMG_4556_Original.jpeg', caption: 'Here’s to many more with you', tiltDeg: -1.6, floatEnabled: true, floatDelay: 0.7, accent: 'lavender' },
  { id: 'photo-15', number: '15', label: 'Photo 15', src: '/src/assets/memories/IMG_4534_Original.jpeg', caption: 'A little spark of magic', tiltDeg: 1.4, floatEnabled: false, floatDelay: 0.2, accent: 'rose' },
  { id: 'photo-16', number: '16', label: 'Photo 16', src: '/src/assets/memories/IMG_4527_Original.jpeg', caption: 'Golden moments with you', tiltDeg: -1.7, floatEnabled: true, floatDelay: 0.8, accent: 'gold' },
  { id: 'photo-17', number: '17', label: 'Photo 17', src: '/src/assets/memories/IMG_4525_Original.jpeg', caption: 'Where time slowed down', tiltDeg: 1.2, floatEnabled: false, floatDelay: 1.3, accent: 'pine' },
  { id: 'photo-18', number: '18', label: 'Photo 18', src: '/src/assets/memories/IMG_4387_Original.jpeg', caption: 'Pure happiness in one frame', tiltDeg: -1.5, floatEnabled: false, floatDelay: 0.5, accent: 'lavender' },
  { id: 'photo-19', number: '19', label: 'Photo 19', src: '/src/assets/memories/IMG_4385_Original.jpeg', caption: 'My comfort person always', tiltDeg: 1.9, floatEnabled: true, floatDelay: 1.0, accent: 'gold' },
  { id: 'photo-20', number: '20', label: 'Photo 20', src: '/src/assets/memories/23473007-841C-413A-9BC8-87336512EB3C_Original.jpeg', caption: 'Just us two against the world', tiltDeg: -1.2, floatEnabled: false, floatDelay: 1.6, accent: 'rose' },
  { id: 'photo-21', number: '21', label: 'Photo 21', src: '/src/assets/memories/FullSizeRender.jpeg', caption: 'Keeping this one close', tiltDeg: 1.3, floatEnabled: false, floatDelay: 0.7, accent: 'pine' },
  { id: 'photo-22', number: '22', label: 'Photo 22', src: '/src/assets/memories/FullSizeRender_Original.jpeg', caption: 'Another reason I adore you', tiltDeg: -1.4, floatEnabled: true, floatDelay: 1.4, accent: 'rose' },
  { id: 'photo-23', number: '23', label: 'Photo 23', src: '/src/assets/memories/9f92d95d-8862-47e3-b9eb-80cf36ef04e8_Original.jpeg', caption: 'One of my all-time favourites', tiltDeg: -1.9, floatEnabled: false, floatDelay: 0.9, accent: 'lavender' },
  { id: 'photo-24', number: '24', label: 'Photo 24', src: '/src/assets/memories/9C12A41B-2C07-4DB9-9768-7D9329B84587_Original.jpeg', caption: 'Always better together', tiltDeg: 1.5, floatEnabled: true, floatDelay: 1.5, accent: 'gold' },
  { id: 'photo-25', number: '25', label: 'Photo 25', src: '/src/assets/memories/89F5516E-C34B-4816-8ED3-7CFB353FEFD6_Original.jpeg', caption: 'Forever starting again with you', tiltDeg: -1.3, floatEnabled: false, floatDelay: 0.6, accent: 'rose' },
  { id: 'photo-26', number: '26', label: 'Photo 26', src: '/src/assets/memories/FEDE141E-E43E-43D1-B8F5-AD435B70A432_Original.jpeg', caption: 'A new memory waiting for us', tiltDeg: 1.6, floatEnabled: true, floatDelay: 1.0, accent: 'gold' },
  { id: 'photo-27', number: '27', label: 'Photo 27', src: '/src/assets/memories/CBED682E-04BF-4227-BC2A-F16118CABE3C_Original.jpeg', caption: 'Saved for our next favourite moment', tiltDeg: -1.5, floatEnabled: false, floatDelay: 0.4, accent: 'lavender' },
];
