-- FIX RLS POLICY FOR STUDENTS
-- Similar issue as bills, likely complexity or visibility issue

-- 1. Reset Policies
drop policy if exists "Enable write access for admins and teachers" on students;
drop policy if exists "Admin write access" on students;
drop policy if exists "Enable read access for all authenticated users" on students;

-- 2. Create Simplified Policies
-- Read: Authenticated users can read
create policy "Read access" on students for select to authenticated using (true);

-- Write (Insert/Update/Delete): Only Admin/Teacher
create policy "Admin insert" on students for insert with check (
  (select role from profiles where id = auth.uid()) in ('admin', 'teacher')
);

create policy "Admin update" on students for update using (
  (select role from profiles where id = auth.uid()) in ('admin', 'teacher')
);

create policy "Admin delete" on students for delete using (
  (select role from profiles where id = auth.uid()) in ('admin', 'teacher')
);

-- 3. Ensure profiles is readable (Crucial!)
-- Just to be super safe, re-run this
drop policy if exists "Profiles are viewable by everyone" on profiles;
create policy "Profiles are viewable by everyone" on profiles for select using (true);
