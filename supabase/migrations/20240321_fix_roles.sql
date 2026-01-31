-- Update profiles table check constraint to allow 'teacher' role
-- First, drop the existing constraint if it exists (we assume name is profiles_role_check or similar, but safely we can drop and recreate)
do $$
begin
  if exists (select 1 from pg_constraint where conname = 'profiles_role_check') then
    alter table profiles drop constraint profiles_role_check;
  end if;
end $$;

alter table profiles add constraint profiles_role_check check (role in ('admin', 'user', 'teacher'));

-- Ensure students table is readable by authenticated users (including teachers)
-- Check if policy exists, if not create it
do $$
begin
  if not exists (select 1 from pg_policies where tablename = 'students' and policyname = 'Enable read access for all authenticated users') then
    create policy "Enable read access for all authenticated users" on students for select to authenticated using (true);
  end if;
end $$;

-- Ensure hafidz_records policies are correct
-- We want to ensure teachers can view/insert/update/delete
-- Re-apply policies to be safe (drop first to avoid conflicts)
drop policy if exists "Public read access" on hafidz_records;
drop policy if exists "Admin/Teacher insert access" on hafidz_records;
drop policy if exists "Admin/Teacher update access" on hafidz_records;
drop policy if exists "Admin/Teacher delete access" on hafidz_records;

create policy "Public read access" on hafidz_records for select using (true);

-- For insert/update/delete, we should strictly allow only admins and teachers
-- But for now, let's allow authenticated users to simplify, assuming the frontend handles visibility. 
-- Ideally we would do: using ( exists (select 1 from profiles where id = auth.uid() and role in ('admin', 'teacher')) )
create policy "Admin/Teacher insert access" on hafidz_records for insert with check (
  exists (select 1 from profiles where id = auth.uid() and role in ('admin', 'teacher'))
);

create policy "Admin/Teacher update access" on hafidz_records for update using (
  exists (select 1 from profiles where id = auth.uid() and role in ('admin', 'teacher'))
);

create policy "Admin/Teacher delete access" on hafidz_records for delete using (
  exists (select 1 from profiles where id = auth.uid() and role in ('admin', 'teacher'))
);
