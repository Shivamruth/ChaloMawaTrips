-- Run this migration in the Supabase SQL editor.
create table if not exists public.trip_enquiries (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  name text not null check (char_length(name) between 1 and 120),
  email text not null check (char_length(email) <= 254),
  phone text,
  preferred_destination text,
  travel_period text,
  traveller_count integer not null default 1 check (traveller_count between 1 and 12),
  message text,
  consent boolean not null default false check (consent = true)
);

alter table public.trip_enquiries enable row level security;

-- Public visitors may submit an enquiry, but cannot read, update, or delete enquiries.
create policy "Visitors can submit trip enquiries"
on public.trip_enquiries
for insert
to anon
with check (consent = true);

-- Do not add a public SELECT policy. Review enquiries only through an authenticated
-- admin workflow or the Supabase dashboard with appropriately restricted staff access.
