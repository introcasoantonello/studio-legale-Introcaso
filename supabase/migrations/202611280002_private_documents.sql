-- Archivio documentale privato. Il percorso deve iniziare con l'UUID dell'utente.
create table if not exists public.studio_documents (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  path text not null unique,
  size bigint not null default 0,
  mime_type text,
  created_at timestamptz not null default now()
);
alter table public.studio_documents enable row level security;
create policy "read own document metadata" on public.studio_documents for select to authenticated using (auth.uid() = owner_id);
create policy "insert own document metadata" on public.studio_documents for insert to authenticated with check (auth.uid() = owner_id and split_part(path,'/',1)=auth.uid()::text);
create policy "delete own document metadata" on public.studio_documents for delete to authenticated using (auth.uid() = owner_id);
insert into storage.buckets(id,name,public,file_size_limit)
values ('studio-documents','studio-documents',false,26214400)
on conflict (id) do update set public=false,file_size_limit=26214400;
create policy "read own private documents" on storage.objects for select to authenticated using (bucket_id='studio-documents' and (storage.foldername(name))[1]=auth.uid()::text);
create policy "upload own private documents" on storage.objects for insert to authenticated with check (bucket_id='studio-documents' and (storage.foldername(name))[1]=auth.uid()::text);
create policy "delete own private documents" on storage.objects for delete to authenticated using (bucket_id='studio-documents' and (storage.foldername(name))[1]=auth.uid()::text);
