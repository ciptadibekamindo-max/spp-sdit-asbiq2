-- Allow Admins to update any profile (crucial for setting roles like 'teacher' or 'admin')
drop policy if exists "Admins can update any profile" on profiles;

create policy "Admins can update any profile" on profiles
  for update using (
    exists (select 1 from profiles where id = auth.uid() and role = 'admin')
  );

-- Also ensure Admins can delete profiles (for Delete User feature)
drop policy if exists "Admins can delete any profile" on profiles;

create policy "Admins can delete any profile" on profiles
  for delete using (
    exists (select 1 from profiles where id = auth.uid() and role = 'admin')
  );
