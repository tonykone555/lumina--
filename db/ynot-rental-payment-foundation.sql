begin;
create schema ynot_rentals;
revoke all on schema ynot_rentals from public, anon, authenticated;
create table ynot_rentals.bookings (
 id uuid primary key default gen_random_uuid(),
 owner_ref text not null, customer_ref text not null, equipment_ref text not null,
 currency text not null check (currency ~ '^[A-Z]{3}$'),
 rental_minor bigint not null check (rental_minor >= 0),
 deposit_minor bigint not null check (deposit_minor >= 0),
 commission_minor bigint not null check (commission_minor between 0 and rental_minor),
 deposit_mode text not null check (deposit_mode in ('registration','authorization','escrow','guarantee')),
 payment_state text not null default 'pending' check (payment_state in ('pending','paid','partially_refunded','refunded','disputed','failed')),
 deposit_state text not null default 'pending' check (deposit_state in ('pending','registered','authorized','escrowed','released','claim_pending','partially_recovered','recovered','unrecoverable')),
 earnings_state text not null default 'pending' check (earnings_state in ('pending','eligible','payout_pending','paid_out','suspended')),
 return_state text not null default 'pending' check (return_state in ('pending','in_transit','received','accepted','disputed')),
 provider_request_id text unique, provider_payment_id text unique, provider_deposit_id text unique,
 created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
 unique(id,currency)
);
create table ynot_rentals.provider_events (
 id uuid primary key default gen_random_uuid(), provider text not null default 'swikly', event_ref text not null,
 booking_id uuid references ynot_rentals.bookings(id), event_type text not null,
 received_at timestamptz not null default now(), verified_at timestamptz, processed_at timestamptz,
 unique(provider,event_ref)
);
create table ynot_rentals.journal (
 id uuid primary key default gen_random_uuid(), booking_id uuid not null, currency text not null,
 event_key text not null unique, debit_account text not null, credit_account text not null,
 amount_minor bigint not null check(amount_minor>0), created_at timestamptz not null default now(),
 check(debit_account<>credit_account),
 foreign key(booking_id,currency) references ynot_rentals.bookings(id,currency)
);
create table ynot_rentals.settlements (
 id uuid primary key default gen_random_uuid(), booking_id uuid not null, currency text not null,
 amount_minor bigint not null check(amount_minor>0), idempotency_key text not null unique,
 state text not null default 'pending' check(state in ('pending','approved','submitted','paid','failed','cancelled')),
 external_ref text unique, created_at timestamptz not null default now(),
 foreign key(booking_id,currency) references ynot_rentals.bookings(id,currency)
);
alter table ynot_rentals.bookings enable row level security;
alter table ynot_rentals.provider_events enable row level security;
alter table ynot_rentals.journal enable row level security;
alter table ynot_rentals.settlements enable row level security;
revoke all on all tables in schema ynot_rentals from public, anon, authenticated;
commit;