create table public.ynot_business_storefronts (
 owner_id uuid primary key references auth.users(id) on delete cascade,
 slug text not null unique check (slug ~ '^[a-z0-9][a-z0-9-]{2,78}[a-z0-9]$'),
 snapshot jsonb not null check (jsonb_typeof(snapshot)='object' and octet_length(snapshot::text)<=350000),
 published boolean not null default false,
 updated_at timestamptz not null default now()
);
alter table public.ynot_business_storefronts enable row level security;
revoke all on public.ynot_business_storefronts from public, anon, authenticated;
grant select,insert,update on public.ynot_business_storefronts to service_role;
