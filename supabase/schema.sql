-- Run this entire script inside your Supabase SQL Editor.

-- 1. Organizer allowlist table (insert your organizer emails here)
create table if not exists public.admin_emails (
  email text primary key,
  added_at timestamptz not null default now()
);

alter table public.admin_emails enable row level security;

-- Helper function: checks if logged-in user's JWT email is in public.admin_emails
create or replace function public.is_organizer()
returns boolean
language sql
security definer
stable
set search_path = public
as $$
  select exists (
    select 1
    from public.admin_emails a
    where lower(a.email) = lower(coalesce(auth.jwt() ->> 'email', ''))
  );
$$;

grant execute on function public.is_organizer() to authenticated, anon;

-- Allow authenticated users to check only via is_organizer(); block direct table tampering
create policy "Organizers can view admin list"
  on public.admin_emails for select
  to authenticated
  using (public.is_organizer());

-- 2. Event registrations & ticket status table
create table if not exists public.registrations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  participant_email text not null,
  participant_name text not null,
  phone text not null,
  college text not null,
  team_name text,
  event_name text not null,
  division_id text not null,
  tier_label text not null,
  amount_inr integer not null check (amount_inr >= 0),
  utr_number text,
  proof_path text not null,
  status text not null default 'pending' check (status in ('pending', 'confirmed', 'rejected')),
  ticket_code text unique,
  admin_note text,
  reviewed_by text,
  reviewed_at timestamptz,
  checked_in_at timestamptz,
  checked_in_by text,
  created_at timestamptz not null default now()
);

create index if not exists idx_registrations_user on public.registrations(user_id, created_at desc);
create index if not exists idx_registrations_status on public.registrations(status, created_at asc);
create index if not exists idx_registrations_ticket_code on public.registrations(ticket_code);

alter table public.registrations enable row level security;

create policy "Participants can read own registrations"
  on public.registrations for select
  to authenticated
  using (auth.uid() = user_id or public.is_organizer());

create policy "Participants can insert own pending registration"
  on public.registrations for insert
  to authenticated
  with check (
    auth.uid() = user_id
    and status = 'pending'
    and ticket_code is null
  );

create policy "Organizers can update registrations"
  on public.registrations for update
  to authenticated
  using (public.is_organizer())
  with check (public.is_organizer());

-- 3. Private storage bucket for uploaded payment screenshots
insert into storage.buckets (id, name, public)
values ('payment-proofs', 'payment-proofs', false)
on conflict (id) do nothing;

create policy "Users upload own payment screenshots"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'payment-proofs'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "Users and organizers view payment screenshots"
  on storage.objects for select
  to authenticated
  using (
    bucket_id = 'payment-proofs'
    and (
      (storage.foldername(name))[1] = auth.uid()::text
      or public.is_organizer()
    )
  );

-- 4. Email OTP table (only accessed via backend service role)
create table if not exists public.email_otps (
  email text primary key,
  otp_hash text not null,
  expires_at timestamptz not null,
  attempts integer not null default 0,
  created_at timestamptz not null default now()
);

alter table public.email_otps enable row level security;

-- Table privileges (RLS policies still enforce per-user / organizer access)
grant usage on schema public to anon, authenticated, service_role;
grant select, insert, update, delete on public.registrations to authenticated, service_role;
grant select, insert, update, delete on public.admin_emails to authenticated, service_role;
grant select, insert, update, delete on public.email_otps to service_role;

-- EXAMPLE: After running this script, add your organizer email(s):
-- insert into public.admin_emails (email) values ('tesseract.2k26@gmail.com');

-- 5. Migration helper if table already exists: add event-day check-in columns
alter table public.registrations add column if not exists checked_in_at timestamptz;
alter table public.registrations add column if not exists checked_in_by text;
create index if not exists idx_registrations_ticket_code on public.registrations(ticket_code);
notify pgrst, 'reload schema';
