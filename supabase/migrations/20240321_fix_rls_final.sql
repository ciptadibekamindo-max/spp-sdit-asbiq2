-- FIX RLS POLICY FOR BILLS
-- The previous policy might be failing because of recursive checks or complexity
-- Let's simplify it and ensure it works

-- 1. Drop existing policies on bills to start fresh
drop policy if exists "Enable read access for all authenticated users" on bills;
drop policy if exists "Enable insert access for admins" on bills;
drop policy if exists "Enable update access for admins" on bills;
drop policy if exists "Enable delete access for admins" on bills;
drop policy if exists "Public read access" on bills;
drop policy if exists "Admin insert access" on bills;
drop policy if exists "Admin update access" on bills;
drop policy if exists "Admin delete access" on bills;

-- 2. Create simplified policies
-- Read: Everyone can read
create policy "Read access" on bills for select using (true);

-- Insert/Update/Delete: Only users with role 'admin' or 'teacher' in profiles
-- We use a more robust subquery
create policy "Admin insert" on bills for insert with check (
  (select role from profiles where id = auth.uid()) in ('admin', 'teacher')
);

create policy "Admin update" on bills for update using (
  (select role from profiles where id = auth.uid()) in ('admin', 'teacher')
);

create policy "Admin delete" on bills for delete using (
  (select role from profiles where id = auth.uid()) in ('admin', 'teacher')
);

-- 3. Ensure profiles table is readable by everyone (needed for the subquery above to work!)
-- If profiles is not readable, the subquery returns null/false
alter table profiles enable row level security;

drop policy if exists "Profiles are viewable by everyone" on profiles;
create policy "Profiles are viewable by everyone" on profiles for select using (true);

-- 4. Double check RLS is enabled
alter table bills enable row level security;
