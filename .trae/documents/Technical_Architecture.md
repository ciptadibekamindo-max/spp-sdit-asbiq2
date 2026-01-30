# Technical Architecture Document - SPP SDIT As-Saabiqun

## 1. Tech Stack
- **Frontend**: React (TypeScript) + Vite
- **Styling**: Tailwind CSS
- **State Management**: Zustand
- **Routing**: React Router DOM
- **Icons**: Lucide-React
- **Backend**: Supabase (BaaS)
  - **Database**: PostgreSQL
  - **Auth**: Supabase Auth
  - **Storage**: Supabase Storage (for payment proofs)
  - **Realtime**: Supabase Realtime (for status updates)

## 2. Project Structure
```
src/
  components/    # Reusable UI components
  hooks/         # Custom React hooks
  pages/         # Application pages/routes
  services/      # API service calls (Supabase client wrappers)
  store/         # Zustand stores
  types/         # TypeScript definitions
  utils/         # Helper functions
  App.tsx        # Main entry point
  main.tsx       # Renderer
supabase/
  migrations/    # Database migrations
```

## 3. Database Schema (Preliminary)

### Tables
- `profiles` (extends auth.users): `id`, `role` (admin/guardian/teacher), `full_name`.
- `students`: `id`, `nis`, `name`, `class`, `parent_id` (FK to profiles).
- `bills`: `id`, `student_id`, `type` (SPP/Daftar Ulang), `amount`, `due_date`, `status` (unpaid/paid), `period`.
- `payments`: `id`, `bill_id`, `amount`, `payment_method`, `proof_url`, `status` (pending/verified/rejected), `verified_by`, `created_at`.

### Security (RLS)
- **Bills**:
  - Guardians can view their own children's bills.
  - Admins can view/edit all.
- **Payments**:
  - Guardians can insert and view their own.
  - Admins can view/edit all.

## 4. Deployment
- **Frontend**: Vercel (recommended) or similar static host.
- **Backend**: Supabase Cloud.

## 5. Integration
- **Stripe**: Not currently requested (Manual Transfer/QRIS mentioned). *Note: If Stripe is needed later, use `stripe_get_config`.*
- **Supabase**: Use `supabase_get_project` to configure.
