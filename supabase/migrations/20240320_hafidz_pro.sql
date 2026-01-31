-- Create hafidz_records table
create table if not exists hafidz_records (
  id uuid default gen_random_uuid() primary key,
  student_id uuid references students(id) on delete cascade not null,
  type text check (type in ('ziyadah', 'murajaah')) not null,
  date date default current_date,
  juz integer,
  surah_start text,
  ayat_start integer,
  surah_end text,
  ayat_end integer,
  score text check (score in ('A', 'B', 'C', 'D')),
  notes text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  created_by uuid references auth.users(id)
);

-- Enable RLS
alter table hafidz_records enable row level security;

-- Policies
create policy "Public read access" on hafidz_records for select using (true);
create policy "Admin/Teacher insert access" on hafidz_records for insert with check (true);
create policy "Admin/Teacher update access" on hafidz_records for update using (true);
create policy "Admin/Teacher delete access" on hafidz_records for delete using (true);

-- Create a view for easier dashboard stats (Optional but helpful)
create or replace view student_hafidz_summary as
select 
  s.id as student_id,
  s.full_name,
  s.class_name,
  count(distinct r.juz) filter (where r.type = 'ziyadah') as total_juz,
  count(r.id) as total_setoran,
  max(r.date) as last_setoran_date
from students s
left join hafidz_records r on s.id = r.student_id
group by s.id;
