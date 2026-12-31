-- Supabase Schema for "Happy New Year, Nehuu"
-- Project ID: docdhdiiphswmgmgqdwj
-- Run this entire script in: Supabase Dashboard -> SQL Editor -> New Query

-- 1. Helper trigger for automatic updated_at timestamps
create or replace function public.handle_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = timezone('utc', now());
  return new;
end;
$$;

-- 2. Memories table (stores all 27 memory slots & optional Supabase Storage overrides)
create table if not exists public.memories (
  id text primary key check (id ~ '^photo-(0[1-9]|1[0-9]|2[0-7])$'),
  slot_number integer not null unique check (slot_number between 1 and 27),
  label text not null check (char_length(label) between 1 and 40),
  caption text not null default '' check (char_length(caption) <= 160),
  image_url text check (
    image_url is null
    or image_url ~ '^https?://'
    or image_url ~ '^/src/assets/'
  ),
  storage_path text check (storage_path is null or char_length(storage_path) <= 255),
  tilt_deg numeric(4, 2) not null default 0,
  float_enabled boolean not null default false,
  float_delay numeric(4, 2) not null default 0,
  accent text not null default 'rose' check (accent in ('rose', 'gold', 'pine', 'lavender')),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

drop trigger if exists set_memories_updated_at on public.memories;
create trigger set_memories_updated_at
  before update on public.memories
  for each row
  execute function public.handle_updated_at();

-- 3. Surprise events table (records when the letter or gift is opened)
create table if not exists public.surprise_events (
  id uuid primary key default gen_random_uuid(),
  event_type text not null check (event_type in ('letter_opened', 'gift_opened')),
  created_at timestamptz not null default timezone('utc', now())
);

-- 4. Enable Row Level Security (RLS) on all tables
alter table public.memories enable row level security;
alter table public.surprise_events enable row level security;

drop policy if exists "memories_select_public" on public.memories;
create policy "memories_select_public"
  on public.memories for select to anon, authenticated using (true);

drop policy if exists "memories_insert_valid" on public.memories;
create policy "memories_insert_valid"
  on public.memories for insert to anon, authenticated
  with check (id ~ '^photo-(0[1-9]|1[0-9]|2[0-7])$');

drop policy if exists "memories_update_valid" on public.memories;
create policy "memories_update_valid"
  on public.memories for update to anon, authenticated
  using (true)
  with check (id ~ '^photo-(0[1-9]|1[0-9]|2[0-7])$');

drop policy if exists "surprise_events_insert_valid" on public.surprise_events;
create policy "surprise_events_insert_valid"
  on public.surprise_events for insert to anon, authenticated
  with check (event_type in ('letter_opened', 'gift_opened'));

drop policy if exists "surprise_events_select_public" on public.surprise_events;
create policy "surprise_events_select_public"
  on public.surprise_events for select to anon, authenticated using (true);

-- 5. Storage bucket for uploaded memory photos (public read, images only, 10 MB max)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'memories',
  'memories',
  true,
  10485760,
  array['image/jpeg', 'image/png', 'image/webp', 'image/gif']
)
on conflict (id) do update
set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "memories_storage_select_public" on storage.objects;
create policy "memories_storage_select_public"
  on storage.objects for select to anon, authenticated using (bucket_id = 'memories');

drop policy if exists "memories_storage_insert_images" on storage.objects;
create policy "memories_storage_insert_images"
  on storage.objects for insert to anon, authenticated with check (bucket_id = 'memories');

drop policy if exists "memories_storage_update_images" on storage.objects;
create policy "memories_storage_update_images"
  on storage.objects for update to anon, authenticated
  using (bucket_id = 'memories') with check (bucket_id = 'memories');

drop policy if exists "memories_storage_delete_images" on storage.objects;
create policy "memories_storage_delete_images"
  on storage.objects for delete to anon, authenticated using (bucket_id = 'memories');

-- 6. Ensure check constraints allow 27 slots if upgrading from an earlier run
alter table public.memories drop constraint if exists memories_id_check;
alter table public.memories
  add constraint memories_id_check check (id ~ '^photo-(0[1-9]|1[0-9]|2[0-7])$');

alter table public.memories drop constraint if exists memories_slot_number_check;
alter table public.memories
  add constraint memories_slot_number_check check (slot_number between 1 and 27);

-- 7. Sync all 27 memory slots
delete from public.memories where slot_number > 27;

insert into public.memories (id, slot_number, label, caption, image_url, tilt_deg, float_enabled, float_delay, accent)
values
  ('photo-01', 1, 'Photo 01', 'A moment I still smile about', '/src/assets/memories/IMG_5235_Original.jpeg', -1.80, true, 0.00, 'rose'),
  ('photo-02', 2, 'Photo 02', 'Right where my heart feels home', '/src/assets/memories/IMG_5229_Original.jpeg', 1.50, false, 0.40, 'gold'),
  ('photo-03', 3, 'Photo 03', 'My favourite kind of peace', '/src/assets/memories/IMG_5173_Original.jpeg', -1.10, false, 0.80, 'pine'),
  ('photo-04', 4, 'Photo 04', 'Laughter I wish I could replay', '/src/assets/memories/IMG_4987_Original.jpeg', 2.00, true, 1.20, 'lavender'),
  ('photo-05', 5, 'Photo 05', 'Soft light and your smile', '/src/assets/memories/IMG_4787_Original.jpeg', 1.20, false, 0.60, 'gold'),
  ('photo-06', 6, 'Photo 06', 'Us being our silly selves', '/src/assets/memories/IMG_4785_Original.png', -2.00, true, 1.60, 'rose'),
  ('photo-07', 7, 'Photo 07', 'One of my prettiest memories', '/src/assets/memories/IMG_4781_Original.jpeg', 1.60, false, 1.00, 'lavender'),
  ('photo-08', 8, 'Photo 08', 'Forever grateful for this day', '/src/assets/memories/IMG_4760_Original.jpeg', -1.40, false, 0.20, 'pine'),
  ('photo-09', 9, 'Photo 09', 'Hands held, hearts full', '/src/assets/memories/IMG_4759_Original.jpeg', -1.50, false, 1.40, 'pine'),
  ('photo-10', 10, 'Photo 10', 'Warmest memory of the year', '/src/assets/memories/IMG_4745_Original.jpeg', -1.90, false, 0.50, 'gold'),
  ('photo-11', 11, 'Photo 11', 'Still my favourite person', '/src/assets/memories/IMG_4734_Original.jpeg', 1.30, false, 1.80, 'lavender'),
  ('photo-12', 12, 'Photo 12', 'Sunshine on a quiet day', '/src/assets/memories/IMG_4667_Original.jpeg', 1.70, true, 0.30, 'gold'),
  ('photo-13', 13, 'Photo 13', 'Saved in my heart forever', '/src/assets/memories/IMG_4588_Original.jpeg', 1.90, false, 1.50, 'pine'),
  ('photo-14', 14, 'Photo 14', 'Here’s to many more with you', '/src/assets/memories/IMG_4556_Original.jpeg', -1.60, true, 0.70, 'lavender'),
  ('photo-15', 15, 'Photo 15', 'A little spark of magic', '/src/assets/memories/IMG_4534_Original.jpeg', 1.40, false, 0.20, 'rose'),
  ('photo-16', 16, 'Photo 16', 'Golden moments with you', '/src/assets/memories/IMG_4527_Original.jpeg', -1.70, true, 0.80, 'gold'),
  ('photo-17', 17, 'Photo 17', 'Where time slowed down', '/src/assets/memories/IMG_4525_Original.jpeg', 1.20, false, 1.30, 'pine'),
  ('photo-18', 18, 'Photo 18', 'Pure happiness in one frame', '/src/assets/memories/IMG_4387_Original.jpeg', -1.50, false, 0.50, 'lavender'),
  ('photo-19', 19, 'Photo 19', 'My comfort person always', '/src/assets/memories/IMG_4385_Original.jpeg', 1.90, true, 1.00, 'gold'),
  ('photo-20', 20, 'Photo 20', 'Just us two against the world', '/src/assets/memories/23473007-841C-413A-9BC8-87336512EB3C_Original.jpeg', -1.20, false, 1.60, 'rose'),
  ('photo-21', 21, 'Photo 21', 'Keeping this one close', '/src/assets/memories/FullSizeRender.jpeg', 1.30, false, 0.70, 'pine'),
  ('photo-22', 22, 'Photo 22', 'Another reason I adore you', '/src/assets/memories/FullSizeRender_Original.jpeg', -1.40, true, 1.40, 'rose'),
  ('photo-23', 23, 'Photo 23', 'One of my all-time favourites', '/src/assets/memories/9f92d95d-8862-47e3-b9eb-80cf36ef04e8_Original.jpeg', -1.90, false, 0.90, 'lavender'),
  ('photo-24', 24, 'Photo 24', 'Always better together', '/src/assets/memories/9C12A41B-2C07-4DB9-9768-7D9329B84587_Original.jpeg', 1.50, true, 1.50, 'gold'),
  ('photo-25', 25, 'Photo 25', 'Forever starting again with you', '/src/assets/memories/89F5516E-C34B-4816-8ED3-7CFB353FEFD6_Original.jpeg', -1.30, false, 0.60, 'rose'),
  ('photo-26', 26, 'Photo 26', 'A new memory waiting for us', '/src/assets/memories/FEDE141E-E43E-43D1-B8F5-AD435B70A432_Original.jpeg', 1.60, true, 1.00, 'gold'),
  ('photo-27', 27, 'Photo 27', 'Saved for our next favourite moment', '/src/assets/memories/CBED682E-04BF-4227-BC2A-F16118CABE3C_Original.jpeg', -1.50, false, 0.40, 'lavender')
on conflict (id) do update
set
  slot_number = excluded.slot_number,
  label = excluded.label,
  caption = excluded.caption,
  image_url = excluded.image_url,
  tilt_deg = excluded.tilt_deg,
  float_enabled = excluded.float_enabled,
  float_delay = excluded.float_delay,
  accent = excluded.accent;
