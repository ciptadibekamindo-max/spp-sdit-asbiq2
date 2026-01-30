-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- Create Enum Types
create type user_role as enum ('admin', 'guardian', 'teacher');
create type bill_status as enum ('pending', 'paid', 'overdue');
create type payment_status as enum ('pending_verification', 'verified', 'rejected');
create type payment_method_type as enum ('transfer', 'qris', 'manual', 'cash');

-- Create Profiles Table (Extends auth.users)
create table profiles (
  id uuid references auth.users on delete cascade primary key,
  full_name text,
  role user_role default 'guardian',
  phone text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Create Students Table
create table students (
  id uuid default uuid_generate_v4() primary key,
  nis text unique not null,
  full_name text not null,
  class_name text not null,
  guardian_id uuid references profiles(id) on delete set null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Create Bills Table
create table bills (
  id uuid default uuid_generate_v4() primary key,
  student_id uuid references students(id) on delete cascade not null,
  title text not null, -- e.g. "SPP Januari 2024"
  type text not null, -- e.g. "SPP", "Daftar Ulang", "Gedung"
  amount numeric not null,
  month integer, -- 1-12
  year integer,
  status bill_status default 'pending',
  due_date date,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Create Payments Table
create table payments (
  id uuid default uuid_generate_v4() primary key,
  bill_id uuid references bills(id) on delete cascade not null,
  amount numeric not null,
  payment_date timestamp with time zone default timezone('utc'::text, now()) not null,
  payment_method payment_method_type not null,
  proof_url text, -- URL to storage
  status payment_status default 'pending_verification',
  notes text,
  verified_by uuid references profiles(id),
  verified_at timestamp with time zone,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS
alter table profiles enable row level security;
alter table students enable row level security;
alter table bills enable row level security;
alter table payments enable row level security;

-- Policies

-- Profiles: Users can read their own profile. Admins can read all.
create policy "Users can view own profile" on profiles
  for select using (auth.uid() = id);

create policy "Admins can view all profiles" on profiles
  for select using (
    exists (select 1 from profiles where id = auth.uid() and role = 'admin')
  );

-- Students: Guardians can view their own students. Admins can view all.
create policy "Guardians can view own students" on students
  for select using (guardian_id = auth.uid());

create policy "Admins can view all students" on students
  for all using (
    exists (select 1 from profiles where id = auth.uid() and role = 'admin')
  );

-- Bills: Guardians can view bills for their students. Admins can view/manage all.
create policy "Guardians can view own bills" on bills
  for select using (
    exists (
      select 1 from students 
      where students.id = bills.student_id 
      and students.guardian_id = auth.uid()
    )
  );

create policy "Admins can view all bills" on bills
  for all using (
    exists (select 1 from profiles where id = auth.uid() and role = 'admin')
  );

-- Payments: Guardians can view/create payments for their bills. Admins can view/manage all.
create policy "Guardians can view own payments" on payments
  for select using (
    exists (
      select 1 from bills 
      join students on bills.student_id = students.id
      where bills.id = payments.bill_id 
      and students.guardian_id = auth.uid()
    )
  );

create policy "Guardians can insert payments" on payments
  for insert with check (
    exists (
      select 1 from bills 
      join students on bills.student_id = students.id
      where bills.id = payments.bill_id 
      and students.guardian_id = auth.uid()
    )
  );

create policy "Admins can view all payments" on payments
  for select using (
    exists (select 1 from profiles where id = auth.uid() and role = 'admin')
  );

create policy "Admins can update payments" on payments
  for update using (
    exists (select 1 from profiles where id = auth.uid() and role = 'admin')
  );

-- Storage Bucket for Payment Proofs
insert into storage.buckets (id, name, public) 
values ('payment_proofs', 'payment_proofs', true)
on conflict do nothing;

create policy "Guardians can upload proofs" on storage.objects
  for insert with check (
    bucket_id = 'payment_proofs' and auth.role() = 'authenticated'
  );

create policy "Anyone can view proofs" on storage.objects
  for select using (bucket_id = 'payment_proofs');
