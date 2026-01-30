# Product Requirements Document (PRD) - SPP SDIT As-Saabiqun

## 1. Introduction
Aplikasi Pembayaran SPP SDIT As-Saabiqun is a web-based application designed to facilitate school fee payments, bill checking, proof upload, and monitoring for guardians (Wali Murid) and school administration (TU/Bendahara). The goal is to provide a professional, secure, and user-friendly experience, especially for non-technical users.

## 2. Target Audience
- **Wali Murid**: Parents/guardians who need to check bills and make payments.
- **Admin TU / Bendahara**: School staff responsible for verifying payments and managing finances.
- **Guru**: Teachers (read-only access) to view specific reports.

## 3. Key Features

### 3.1. Wali Murid (Guardian)
- **Login**: Using NIS (Student ID) or Parent Account.
- **Dashboard**:
  - Summary of active bills.
  - "Bayar SPP Sekarang" (Pay Now) CTA.
  - Latest payment status.
- **Bill Management**:
  - View monthly SPP bills, re-registration fees, and other fees.
  - View full bill history (Active & Past).
- **Payment**:
  - Methods: Bank Transfer, QRIS, Manual (Upload Proof).
  - Upload payment proof.
  - View payment history.
  - Status tracking (Unpaid / Waiting Verification / Paid).
- **Notifications**: Payment status updates.
- **Programs**: Information on MBG (Government Program) and Tahfidz Program.

### 3.2. Admin TU / Bendahara
- **Dashboard**:
  - Payment verification queue.
  - Financial reports.
  - Search/Filter by class, student, period.
- **Management**:
  - Verify payments (Accept/Reject).
  - Manage student data and bills (implied).

### 3.3. Guru (Teacher)
- **Read-only Access**: View specific reports.

## 4. User Experience (UX) Principles
- **Mobile-First**: Optimized for mobile devices.
- **Simple Flow**: One task per screen.
- **Visual Feedback**: Color-coded statuses (Red/Yellow/Green).
- **Accessibility**: High contrast, large buttons, clear text.

## 5. Success Metrics
- Reduction in manual payment inquiries.
- Faster verification process.
- Increased on-time payments.
