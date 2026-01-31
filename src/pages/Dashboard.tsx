import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CreditCard, ArrowRight, Clock, Database } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../lib/supabase';

const Dashboard = () => {
  const navigate = useNavigate();
  const { profile, loading: authLoading } = useAuth();
  const [stats, setStats] = useState({
    totalDue: 0,
    activeBillsCount: 0,
    lastPaymentStatus: 'Belum Ada',
    studentName: 'Memuat...',
    studentClass: ''
  });
  const [loading, setLoading] = useState(true);
  const [hasData, setHasData] = useState(false);
  const [seeding, setSeeding] = useState(false);

  useEffect(() => {
    if (!authLoading) {
        if (profile) {
            fetchDashboardData();
        } else {
            setLoading(false);
        }
    }
  }, [profile, authLoading]);

  const fetchDashboardData = async () => {
    if (!profile) {
        setLoading(false);
        return;
    }

    console.log('Fetching dashboard data for:', profile.id);

    try {
      // 1. Get Student Info
      // First try to find by guardian_id directly
      let { data: student, error } = await supabase
        .from('students')
        .select('*')
        .eq('guardian_id', profile.id)
        .maybeSingle();

      // If not found by ID, try fallback to email matching (if we had stored email)
      // For now, let's just stick to ID linking as it is safer.
      
      console.log('Student fetch result:', { student, error });

      if (student) {
        setHasData(true);
        // 2. Get Bills
        const { data: bills } = await supabase
          .from('bills')
          .select('amount')
          .eq('student_id', student.id)
          .eq('status', 'pending');

        const totalDue = bills?.reduce((acc, curr) => acc + curr.amount, 0) || 0;

        // 3. Get Last Payment
        const { data: lastPayment } = await supabase
          .from('payments')
          .select('status, bills!inner(student_id)')
          .eq('bills.student_id', student.id)
          .order('created_at', { ascending: false })
          .limit(1)
          .single();

        setStats({
          totalDue,
          activeBillsCount: bills?.length || 0,
          lastPaymentStatus: lastPayment?.status || 'Belum Ada',
          studentName: student.full_name,
          studentClass: student.class_name
        });
        setLoading(false); // Explicitly stop loading on success
      } else {
        setHasData(false);
        setLoading(false); // Explicitly stop loading on no data
      }
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      setLoading(false); // Ensure loading stops on error
    }
    // Removed finally block to avoid race conditions or double state updates
  };

  const handleSeedData = async () => {
    setSeeding(true);
    try {
      const { error } = await supabase.rpc('seed_account');
      if (error) throw error;
      
      alert('Data demo berhasil dibuat! Halaman akan dimuat ulang.');
      window.location.reload();
    } catch (error: any) {
      console.error('Seeding failed:', error);
      alert('Gagal membuat data demo: ' + error.message);
    } finally {
      setSeeding(false);
    }
  };

  if (loading) return (
    <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
    </div>
  );

  // Empty State with Seed Button
  if (!hasData) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center space-y-6">
        <div className="bg-primary/10 p-4 rounded-full">
          <Database className="h-12 w-12 text-primary" />
        </div>
        <div className="max-w-md space-y-2">
          <h1 className="text-2xl font-bold text-gray-900">Selamat Datang di Dashboard</h1>
          <p className="text-gray-500">
            Akun Anda belum memiliki data siswa atau tagihan. Untuk keperluan demonstrasi, Anda dapat membuat data contoh secara otomatis.
          </p>
        </div>
        <Button onClick={handleSeedData} isLoading={seeding} size="lg">
          Generate Data Demo
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Welcome Section */}
      <div className="bg-gradient-to-r from-primary to-primary-hover rounded-2xl p-8 text-white shadow-lg relative overflow-hidden">
        <div className="relative z-10">
          <h1 className="text-3xl font-bold mb-2">Dashboard</h1>
          <p className="text-blue-100 text-lg">Assalamualaikum, {profile?.full_name || 'Wali Murid'}</p>
          
          <div className="mt-6 flex flex-wrap gap-4">
             <Button 
               onClick={() => navigate('/bills')} 
               className="bg-white text-primary hover:bg-blue-50 border-none"
             >
               Bayar SPP Sekarang <ArrowRight className="ml-2 h-4 w-4" />
             </Button>
          </div>
        </div>
        
        {/* Decorative Background Elements */}
        <div className="absolute right-0 top-0 h-full w-1/3 bg-white/5 skew-x-12 transform translate-x-1/2" />
        <div className="absolute right-10 bottom-0 h-24 w-24 bg-white/10 rounded-full blur-2xl" />
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="border-l-4 border-l-primary hover:shadow-md transition-shadow">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-gray-500 text-sm font-medium">Total Tagihan Aktif</p>
              <h3 className="text-3xl font-bold mt-2 text-gray-900">
                Rp {stats.totalDue.toLocaleString('id-ID')}
              </h3>
            </div>
            <div className="bg-primary/10 p-3 rounded-xl">
              <CreditCard className="h-6 w-6 text-primary" />
            </div>
          </div>
          <p className="text-sm mt-4 text-gray-500">
            <span className="font-bold text-primary">{stats.activeBillsCount}</span> Tagihan belum dibayar
          </p>
        </Card>

        <Card className="border-l-4 border-l-yellow-400 hover:shadow-md transition-shadow">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-gray-500 text-sm font-medium">Status Pembayaran Terakhir</p>
              <h3 className="text-lg font-bold mt-2 text-gray-900 capitalize">
                {stats.lastPaymentStatus.replace('_', ' ')}
              </h3>
            </div>
            <div className="bg-yellow-50 p-3 rounded-xl">
              <Clock className="h-6 w-6 text-yellow-600" />
            </div>
          </div>
          <div className="mt-4">
             <Button variant="ghost" size="sm" className="p-0 h-auto text-primary hover:text-primary-hover group" onClick={() => navigate('/history')}>
               Lihat Riwayat <ArrowRight className="ml-1 h-3 w-3 transition-transform group-hover:translate-x-1" />
             </Button>
          </div>
        </Card>

        <Card className="border-l-4 border-l-blue-400 hover:shadow-md transition-shadow">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-gray-500 text-sm font-medium">Siswa</p>
              <h3 className="text-lg font-bold mt-2 text-gray-900">{stats.studentName}</h3>
            </div>
            <div className="bg-blue-50 p-3 rounded-xl">
              <div className="h-6 w-6 flex items-center justify-center text-sm font-bold text-blue-600">
                {stats.studentName.charAt(0)}
              </div>
            </div>
          </div>
          <p className="text-sm mt-4 text-gray-500">Kelas <span className="font-semibold text-gray-900">{stats.studentClass}</span></p>
        </Card>
      </div>
    </div>
  );
};

export default Dashboard;
