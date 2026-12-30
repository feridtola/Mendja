-- No public profiles or app-state tables. Only trusted backend code may grant access.
create schema if not exists mendja_private;
revoke all on schema mendja_private from public, anon, authenticated;
create table mendja_private.access (
  user_id uuid primary key references auth.users(id) on delete cascade,
  valid_until timestamptz not null
);
alter table mendja_private.access enable row level security;
revoke all on mendja_private.access from public, anon, authenticated;

create function mendja_private.can_listen() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from mendja_private.access
                 where user_id = auth.uid() and valid_until > now());
$$;
revoke all on function mendja_private.can_listen() from public, anon;
grant usage on schema mendja_private to authenticated;
grant execute on function mendja_private.can_listen() to authenticated;

insert into storage.buckets(id,name,public,allowed_mime_types)
values ('mendja-premium','mendja-premium',false,array['audio/mpeg']);
create policy mendja_paid_read on storage.objects for select to authenticated
using (bucket_id = 'mendja-premium' and (select mendja_private.can_listen()));
