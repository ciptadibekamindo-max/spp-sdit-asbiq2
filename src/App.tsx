import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import Layout from './components/layout/Layout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Bills from './pages/Bills';
import History from './pages/History';
import UploadPage from './pages/Upload';
import AdminDashboard from './pages/AdminDashboard';
import AdminBills from './pages/AdminBills';
import AdminStudents from './pages/AdminStudents';
import CreateStudent from './pages/CreateStudent';
import EditStudent from './pages/EditStudent';
import AdminUsers from './pages/AdminUsers';
import CreateUser from './pages/CreateUser';
import Settings from './pages/Settings';
import CreateBill from './pages/CreateBill';
import AdminEskul from './pages/admin/AdminEskul';

// HafidzPro Pages
import HafidzDashboard from './pages/hafidz/HafidzDashboard';
import HafidzInput from './pages/hafidz/HafidzInput';
import HafidzHistory from './pages/hafidz/HafidzHistory';
import ProgramMBG from './pages/ProgramMBG';
import KbmPage from './pages/KbmPage';
import LpaPage from './pages/LpaPage';
import RaportPage from './pages/RaportPage';
import EskulPage from './pages/EskulPage';

// Protected Route Wrapper
const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const { session, loading } = useAuth();
  
  if (loading) return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  if (!session) return <Navigate to="/login" replace />;
  
  return <>{children}</>;
};

function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      
      <Route element={<ProtectedRoute><Layout /></ProtectedRoute>}>
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/bills" element={<Bills />} />
        <Route path="/history" element={<History />} />
        <Route path="/upload" element={<UploadPage />} />
        <Route path="/admin" element={<AdminDashboard />} />
        <Route path="/admin/bills" element={<AdminBills />} />
        <Route path="/admin/students" element={<AdminStudents />} />
        <Route path="/admin/students/create" element={<CreateStudent />} />
        <Route path="/admin/students/edit/:id" element={<EditStudent />} />
        <Route path="/admin/users" element={<AdminUsers />} />
        <Route path="/admin/users/create" element={<CreateUser />} />
        <Route path="/admin/create-bill" element={<CreateBill />} />
        <Route path="/admin/academic/eskul" element={<AdminEskul />} />
        
        {/* HafidzPro Routes */}
        <Route path="/hafidz" element={<HafidzDashboard />} />
        <Route path="/hafidz/input" element={<HafidzInput />} />
        <Route path="/hafidz/history" element={<HafidzHistory />} />
        <Route path="/mbg" element={<ProgramMBG />} />
        <Route path="/kbm" element={<KbmPage />} />
        <Route path="/kbm/lpa" element={<LpaPage />} />
        <Route path="/kbm/raport" element={<RaportPage />} />
        <Route path="/eskul" element={<EskulPage />} />

        <Route path="/settings" element={<Settings />} />
      </Route>
    </Routes>
  );
}

function App() {
  return (
    <AuthProvider>
      <Router>
        <AppRoutes />
        <Toaster position="top-center" toastOptions={{ duration: 4000 }} />
      </Router>
    </AuthProvider>
  );
}

export default App;
