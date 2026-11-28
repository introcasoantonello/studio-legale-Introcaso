-- Dati strutturati dello Studio. Ogni riga è isolata per utente tramite RLS.
create extension if not exists pgcrypto;
create table if not exists public.studio_records (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  record_type text not null check (record_type in ('fascicoli','atti','scadenze','modelli')),
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);
create index if not exists studio_records_user_type_idx on public.studio_records(user_id,record_type);
alter table public.studio_records enable row level security;
create policy "read own studio records" on public.studio_records for select to authenticated using (auth.uid() = user_id);
create policy "insert own studio records" on public.studio_records for insert to authenticated with check (auth.uid() = user_id);
create policy "update own studio records" on public.studio_records for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "delete own studio records" on public.studio_records for delete to authenticated using (auth.uid() = user_id);
