-- Create tables for KBM, Eskul, and MBG data management

-- 1. Schedules (Jadwal Pelajaran)
create table if not exists schedules (
  id uuid default gen_random_uuid() primary key,
  day text not null, -- Senin, Selasa, etc.
  time_start time not null,
  time_end time not null,
  subject text not null,
  teacher text,
  class_name text, -- Optional: if schedule is specific to a class
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 2. Academic Calendar (Agenda Akademik)
create table if not exists academic_events (
  id uuid default gen_random_uuid() primary key,
  title text not null,
  date date not null,
  type text not null, -- Ujian, Libur, Kegiatan
  description text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 3. Extracurriculars (Eskul)
create table if not exists extracurriculars (
  id uuid default gen_random_uuid() primary key,
  name text not null,
  day text not null,
  time_start time not null,
  time_end time not null,
  coach text not null,
  icon text, -- Store icon name as string
  color text, -- Store color class as string
  description text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 4. MBG Menu (Menu Makan Bergizi Gratis)
create table if not exists mbg_menus (
  id uuid default gen_random_uuid() primary key,
  day text not null, -- Senin, Selasa, etc.
  menu_items text not null, -- Comma separated or description
  week_start_date date, -- Optional: to rotate menus weekly
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS
alter table schedules enable row level security;
alter table academic_events enable row level security;
alter table extracurriculars enable row level security;
alter table mbg_menus enable row level security;

-- Policies: Public Read, Admin Write

-- Schedules
create policy "Public read schedules" on schedules for select using (true);
create policy "Admin manage schedules" on schedules for all using (
  exists (select 1 from profiles where id = auth.uid() and role in ('admin', 'teacher'))
);

-- Academic Events
create policy "Public read academic_events" on academic_events for select using (true);
create policy "Admin manage academic_events" on academic_events for all using (
  exists (select 1 from profiles where id = auth.uid() and role in ('admin', 'teacher'))
);

-- Extracurriculars
create policy "Public read extracurriculars" on extracurriculars for select using (true);
create policy "Admin manage extracurriculars" on extracurriculars for all using (
  exists (select 1 from profiles where id = auth.uid() and role in ('admin', 'teacher'))
);

-- MBG Menus
create policy "Public read mbg_menus" on mbg_menus for select using (true);
create policy "Admin manage mbg_menus" on mbg_menus for all using (
  exists (select 1 from profiles where id = auth.uid() and role in ('admin', 'teacher'))
);
