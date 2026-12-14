create table public.records(
  owner uuid not null default auth.uid() references auth.users on delete cascade,
  id text not null, kind text not null, data jsonb not null,
  updated bigint not null, deleted boolean not null default false,
  primary key(owner,id));
alter table public.records enable row level security;
create policy "own rows" on public.records for all to authenticated
  using(owner=auth.uid()) with check(owner=auth.uid());
insert into storage.buckets(id,name,public) values('media','media',false);
create policy "own files" on storage.objects for all to authenticated
  using(bucket_id='media' and (storage.foldername(name))[1]=auth.uid()::text)
  with check(bucket_id='media' and (storage.foldername(name))[1]=auth.uid()::text);
