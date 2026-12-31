import { supabase } from '../lib/supabase';
import { MemorySlot } from '../data/memories';

export interface RemoteMemoryRow {
  id: string;
  slot_number: number;
  label: string;
  caption: string;
  image_url: string | null;
  storage_path: string | null;
  updated_at?: string;
}

const ALLOWED_IMAGE_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
]);

const MAX_FILE_BYTES = 10 * 1024 * 1024; // 10 MB

export function isSafeImageUrl(url: string | null | undefined): url is string {
  if (!url) return false;
  const trimmed = url.trim();
  if (trimmed.startsWith('/src/assets/') || trimmed.startsWith('/memories/')) {
    return true;
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function validateImageFile(file: File): string | null {
  if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
    return 'Please choose a JPG, PNG, WebP, or GIF image.';
  }
  if (file.size > MAX_FILE_BYTES) {
    return 'Please choose an image smaller than 10 MB.';
  }
  return null;
}

function getSafeExtension(file: File): string {
  if (file.type === 'image/png') return 'png';
  if (file.type === 'image/webp') return 'webp';
  if (file.type === 'image/gif') return 'gif';
  return 'jpg';
}

export async function fetchRemoteMemories(): Promise<Record<string, RemoteMemoryRow>> {
  const { data, error } = await supabase
    .from('memories')
    .select('id, slot_number, label, caption, image_url, storage_path, updated_at')
    .order('slot_number', { ascending: true });

  if (error || !data) {
    return {};
  }

  const map: Record<string, RemoteMemoryRow> = {};
  for (const row of data) {
    const safeUrl = isSafeImageUrl(row.image_url) ? row.image_url : null;
    map[row.id] = {
      id: row.id,
      slot_number: row.slot_number,
      label: row.label,
      caption: row.caption,
      image_url: safeUrl,
      storage_path: row.storage_path ?? null,
      updated_at: row.updated_at,
    };
  }
  return map;
}

export async function uploadMemoryToSupabase(
  slot: MemorySlot,
  file: File,
): Promise<RemoteMemoryRow | null> {
  const ext = getSafeExtension(file);
  const safeId = slot.id.replace(/[^a-z0-9-]/gi, '');
  const storagePath = `${safeId}/${Date.now()}.${ext}`;

  const { error: uploadError } = await supabase.storage
    .from('memories')
    .upload(storagePath, file, {
      contentType: file.type,
      cacheControl: '3600',
      upsert: true,
    });

  if (uploadError) {
    return null;
  }

  const { data: publicUrlData } = supabase.storage
    .from('memories')
    .getPublicUrl(storagePath);

  const publicUrl = publicUrlData?.publicUrl;
  if (!isSafeImageUrl(publicUrl)) {
    return null;
  }

  const slotNumber = Number(slot.number);
  const payload = {
    id: slot.id,
    slot_number: Number.isFinite(slotNumber) ? slotNumber : 1,
    label: slot.label,
    caption: slot.caption,
    image_url: publicUrl,
    storage_path: storagePath,
    tilt_deg: slot.tiltDeg,
    float_enabled: slot.floatEnabled,
    float_delay: slot.floatDelay,
    accent: slot.accent,
  };

  const { data, error: dbError } = await supabase
    .from('memories')
    .upsert(payload, { onConflict: 'id' })
    .select('id, slot_number, label, caption, image_url, storage_path, updated_at')
    .single();

  if (dbError || !data) {
    return null;
  }

  return data;
}

export async function clearRemoteMemory(slotId: string, storagePath?: string | null): Promise<boolean> {
  if (storagePath && !storagePath.includes('..')) {
    await supabase.storage.from('memories').remove([storagePath]).catch(() => {});
  }

  const { error } = await supabase
    .from('memories')
    .update({ image_url: null, storage_path: null })
    .eq('id', slotId);

  return !error;
}

export async function recordSurpriseEvent(
  eventType: 'letter_opened' | 'gift_opened',
): Promise<void> {
  try {
    await supabase.from('surprise_events').insert({ event_type: eventType });
  } catch {
    // Non-blocking: never interrupt romantic animations if DB isn't migrated yet
  }
}
