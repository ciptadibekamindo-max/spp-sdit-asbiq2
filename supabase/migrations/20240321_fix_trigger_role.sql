-- Fix trigger to use valid role 'user' instead of 'guardian'
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, full_name, role)
  values (new.id, new.raw_user_meta_data->>'full_name', 'user');
  return new;
end;
$$ language plpgsql security definer;

-- Optional: Update existing 'guardian' roles to 'user' to be consistent
update profiles set role = 'user' where role = 'guardian';
