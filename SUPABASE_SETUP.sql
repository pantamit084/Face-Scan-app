-- 1. Enable pgvector extension
create extension if not exists vector;

-- 2. Create 'users' table with face descriptors
create table if not exists users (
  id uuid default gen_random_uuid() primary key,
  name text not null,
  face_descriptor vector(128) not null,
  created_at timestamp with time zone default now()
);

-- 3. Create 'attendance' table
create table if not exists attendance (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references users(id),
  name text not null,
  time text not null, -- Changed from time to text to match frontend time string format
  date date not null,
  latitude float8,
  longitude float8,
  map_link text,
  created_at timestamp with time zone default now()
);

-- 4. Create 'config' table
create table if not exists config (
  id integer primary key default 1,
  target_lat float8 default 0,
  target_lng float8 default 0,
  allowed_radius float8 default 0.5, -- in KM
  strictness float8 default 0.45, -- Lower = stricter
  check (id = 1)
);

-- Insert default config if not exists
insert into config (id, target_lat, target_lng, allowed_radius)
values (1, 0, 0, 0.5)
on conflict (id) do nothing;

-- 5. Enable RLS
alter table users enable row level security;
alter table attendance enable row level security;
alter table config enable row level security;

-- 6. Create Policies (Public Access for Demo/Dev)
create policy "Public Access Users" on users for all using (true) with check (true);
create policy "Public Access Attendance" on attendance for all using (true) with check (true);
create policy "Public Access Config" on config for all using (true) with check (true);

-- 7. Match face function
create or replace function match_face (
  query_embedding vector(128),
  match_threshold float,
  match_count int
)
returns table (
  id uuid,
  name text,
  similarity float
)
language plpgsql
as $$
begin
  return query
  select
    users.id,
    users.name,
    1 - (users.face_descriptor <=> query_embedding) as similarity
  from users
  where 1 - (users.face_descriptor <=> query_embedding) > match_threshold
  order by users.face_descriptor <=> query_embedding
  limit match_count;
end;
$$;
