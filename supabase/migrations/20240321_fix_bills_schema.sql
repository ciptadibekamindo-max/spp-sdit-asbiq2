-- Create students table if not exists
create table if not exists students (
  id uuid default gen_random_uuid() primary key,
  full_name text not null,
  class_name text not null,
  nis text,
  guardian_id uuid references auth.users(id),
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Create bills table if not exists
create table if not exists bills (
  id uuid default gen_random_uuid() primary key,
  student_id uuid references students(id) on delete cascade not null,
  title text not null,
  type text not null,
  amount integer not null,
  status text default 'pending',
  due_date date,
  month integer,
  year integer,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Add month/year columns if missing (idempotent)
do $$
begin
  if not exists (select 1 from information_schema.columns where table_name = 'bills' and column_name = 'month') then
    alter table bills add column month integer;
  end if;
  if not exists (select 1 from information_schema.columns where table_name = 'bills' and column_name = 'year') then
    alter table bills add column year integer;
  end if;
end $$;

-- Enable RLS
alter table students enable row level security;
alter table bills enable row level security;

-- Policies for Students
drop policy if exists "Enable read access for all authenticated users" on students;
create policy "Enable read access for all authenticated users" on students for select to authenticated using (true);

drop policy if exists "Enable write access for admins and teachers" on students;
create policy "Enable write access for admins and teachers" on students for all using (
  exists (select 1 from profiles where id = auth.uid() and role in ('admin', 'teacher'))
);

-- Policies for Bills
drop policy if exists "Enable read access for all authenticated users" on bills;
create policy "Enable read access for all authenticated users" on bills for select to authenticated using (true);

drop policy if exists "Enable insert access for admins" on bills;
create policy "Enable insert access for admins" on bills for insert with check (
  exists (select 1 from profiles where id = auth.uid() and role in ('admin', 'teacher'))
);

drop policy if exists "Enable update access for admins" on bills;
create policy "Enable update access for admins" on bills for update using (
  exists (select 1 from profiles where id = auth.uid() and role in ('admin', 'teacher'))
);

drop policy if exists "Enable delete access for admins" on bills;
create policy "Enable delete access for admins" on bills for delete using (
  exists (select 1 from profiles where id = auth.uid() and role in ('admin', 'teacher'))
);
