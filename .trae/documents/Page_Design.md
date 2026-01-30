# Page Design Documentation - SPP SDIT As-Saabiqun

## 1. Design System

### Palette
- **Primary**: `#0e5178` (Deep Blue)
- **Background**: `#FFFFFF`
- **Success**: Soft Green
- **Warning**: Neutral Yellow
- **Error**: Soft Red

### Typography
- **Font**: Inter or Poppins.
- **Headings**: Bold, Primary Color.
- **Body**: Regular, Dark Grey.

## 2. Page Layouts

### 2.1. Mobile Navigation
- **Top Bar**: Logo + App Name + Menu Icon (Hamburger).
- **Drawer Menu**: Dashboard, Tagihan, Upload Bukti, Riwayat, MBG/Tahfidz, Logout.
- **Footer**: Simplified or hidden on mobile to prioritize content space.

### 2.2. Desktop Navigation
- **Header**: Full menu visible.
- **Footer**: Standard footer with info.

## 3. Key Pages

### 3.1. Login Page
- Clean, centered card.
- Input: NIS or Email.
- Password field.
- "Masuk" Button (Primary).

### 3.2. Dashboard (Wali Murid)
- **Header**: Greeting.
- **Summary Card**: Total Active Bills.
- **Main CTA**: "Bayar SPP Sekarang" (Large, Sticky or Prominent).
- **Recent Status**: List of recent payment statuses (e.g., "SPP Januari - Lunas").

### 3.3. Halaman Tagihan (Bills)
- List of unpaid bills.
- Filter by type (SPP, Uang Gedung, etc.).
- Detail view for each bill.

### 3.4. Upload Bukti (Payment)
- Select Bill(s) to pay.
- Select Payment Method (Transfer/QRIS).
- Upload Area (Drag & Drop or File Picker).
- Submit Button.

### 3.5. Dashboard Admin
- **Stats**: Total Verified, Total Pending.
- **Verification Queue**: Table/List of pending payments with "Verify" actions.
- **Search**: Search by NIS/Name.
