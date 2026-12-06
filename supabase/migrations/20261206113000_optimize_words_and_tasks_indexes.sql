-- Applied to Supabase project nyrhcrsylkhdkzahtgnl on 2026-12-06.
-- Keep the duplicate words(h) index that has recorded scans.
-- Add a covering index for task lookups and class deletion cascades.
drop index if exists public.words_h_idx;
create index if not exists tasks_class_id_idx on public.tasks (class_id);
