-- Run this in your Supabase project's SQL Editor (Dashboard > SQL Editor > New Query)

create table if not exists profiles (
  id uuid references auth.users on delete cascade primary key,
  due_date date,
  blood_group text,
  allergies text,
  created_at timestamp with time zone default now()
);

-- Row Level Security: each user can only read/write their own profile
alter table profiles enable row level security;

create policy "Users can view their own profile"
  on profiles for select
  using (auth.uid() = id);

create policy "Users can insert their own profile"
  on profiles for insert
  with check (auth.uid() = id);

create policy "Users can update their own profile"
  on profiles for update
  using (auth.uid() = id);
