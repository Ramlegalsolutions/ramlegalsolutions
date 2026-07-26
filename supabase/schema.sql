-- RAM Legal Solutions CRM — schema + Row Level Security
-- Run this once in the Supabase SQL Editor (Project → SQL Editor → New query).
--
-- IDs are `uuid` (Supabase's default primary key type when a table is
-- created via the dashboard Table Editor), not `bigint`. The app code reads
-- and writes all ids as plain strings — never wrap them in Number()/parseInt().

create table if not exists clients (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  phone text,
  email text,
  address text,
  referral_source text,
  notes text,
  created_at timestamp default now()
);

create table if not exists matters (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references clients(id),
  title text not null,
  case_reference text,
  court text,
  matter_type text default 'private',
  status text default 'active',
  next_hearing_date date,
  notes text,
  drive_folder_link text,
  created_at timestamp default now()
);

create table if not exists tasks (
  id uuid primary key default gen_random_uuid(),
  matter_id uuid references matters(id),
  title text not null,
  due_date date,
  is_done boolean default false,
  priority text default 'medium',
  created_at timestamp default now()
);

-- Helpful indexes for the dashboard queries
create index if not exists idx_matters_client_id on matters(client_id);
create index if not exists idx_matters_next_hearing_date on matters(next_hearing_date);
create index if not exists idx_tasks_matter_id on tasks(matter_id);
create index if not exists idx_tasks_due_date on tasks(due_date);
create index if not exists idx_tasks_is_done on tasks(is_done);

-- Row Level Security: this is a single-user CRM, so any signed-in user
-- (i.e. the one advocate account you create in Supabase Auth) has full
-- access. Anonymous/unauthenticated requests are rejected.
alter table clients enable row level security;
alter table matters enable row level security;
alter table tasks enable row level security;

create policy "Authenticated users can manage clients"
  on clients for all
  using (auth.role() = 'authenticated')
  with check (auth.role() = 'authenticated');

create policy "Authenticated users can manage matters"
  on matters for all
  using (auth.role() = 'authenticated')
  with check (auth.role() = 'authenticated');

create policy "Authenticated users can manage tasks"
  on tasks for all
  using (auth.role() = 'authenticated')
  with check (auth.role() = 'authenticated');
