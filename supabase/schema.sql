create table if not exists posts (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  message text not null,
  created_at timestamptz not null default now()
);

alter table posts enable row level security;

create policy "Anyone can read posts"
  on posts for select
  to anon
  using (true);

create policy "Anyone can insert posts"
  on posts for insert
  to anon
  with check (true);
