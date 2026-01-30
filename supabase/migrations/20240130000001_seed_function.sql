-- Function to seed data for the current user
create or replace function seed_account()
returns void
language plpgsql
security definer
as $$
declare
  new_student_id uuid;
  jan_bill_id uuid;
  feb_bill_id uuid;
  user_id uuid;
begin
  -- Get current user id
  user_id := auth.uid();
  
  if user_id is null then
    raise exception 'Not authenticated';
  end if;

  -- 1. Create Profile if not exists
  insert into public.profiles (id, full_name, role)
  values (user_id, 'Wali Murid Demo', 'guardian')
  on conflict (id) do nothing;

  -- 2. Create Student
  insert into public.students (nis, full_name, class_name, guardian_id)
  values ('2024001', 'Ahmad Fulan', '4A', user_id)
  returning id into new_student_id;

  -- 3. Create Bills
  
  -- Bill 1: SPP January (Paid)
  insert into public.bills (student_id, title, type, amount, month, year, status, due_date)
  values (new_student_id, 'SPP Januari 2024', 'SPP', 150000, 1, 2024, 'paid', '2024-01-10')
  returning id into jan_bill_id;

  -- Bill 2: SPP February (Pending)
  insert into public.bills (student_id, title, type, amount, month, year, status, due_date)
  values (new_student_id, 'SPP Februari 2024', 'SPP', 150000, 2, 2024, 'pending', '2024-02-10')
  returning id into feb_bill_id;

  -- Bill 3: Uang Gedung (Pending)
  insert into public.bills (student_id, title, type, amount, month, year, status, due_date)
  values (new_student_id, 'Uang Gedung Term 2', 'Gedung', 300000, null, 2024, 'pending', '2024-02-20');

  -- 4. Create Payment History for January
  insert into public.payments (bill_id, amount, payment_date, payment_method, status, notes)
  values (jan_bill_id, 150000, '2024-01-05', 'transfer', 'verified', 'Pembayaran via Mobile Banking');

end;
$$;
