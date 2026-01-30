import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CreditCard, ArrowRight, Clock, Database } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../lib/supabase';

const Dashboard = () => {
  const navigate = useNavigate();
  const { profile } = useAuth();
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
    fetchDashboardData();
  }, [profile]);

  const fetchDashboardData = async () => {
    if (!profile) return;

    try {
      // 1. Get Student Info
      const { data: student } = await supabase
        .from('students')
        .select('*')
        .eq('guardian_id', profile.id)
        .single();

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
      } else {
        setHasData(false);
      }
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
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

  if (loading) return <div className="p-8 text-center">Memuat data dashboard...</div>;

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
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-500">Assalamualaikum, {profile?.full_name || 'Wali Murid'}</p>
        </div>
        <Button onClick={() => navigate('/bills')}>
          Bayar SPP Sekarang <ArrowRight className="ml-2 h-4 w-4" />
        </Button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="bg-primary text-white border-none">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-primary-light text-sm font-medium">Total Tagihan Aktif</p>
              <h3 className="text-3xl font-bold mt-2">
                Rp {stats.totalDue.toLocaleString('id-ID')}
              </h3>
            </div>
            <div className="bg-white/10 p-2 rounded-lg">
              <CreditCard className="h-6 w-6 text-white" />
            </div>
          </div>
          <p className="text-sm mt-4 text-primary-light">
            {stats.activeBillsCount} Tagihan belum dibayar
          </p>
        </Card>

        <Card>
          <div className="flex justify-between items-start">
            <div>
              <p className="text-gray-500 text-sm font-medium">Status Pembayaran Terakhir</p>
              <h3 className="text-lg font-bold mt-2 text-gray-900 capitalize">
                {stats.lastPaymentStatus.replace('_', ' ')}
              </h3>
            </div>
            <div className="bg-yellow-50 p-2 rounded-lg">
              <Clock className="h-6 w-6 text-warning" />
            </div>
          </div>
          <div className="mt-4">
             <Button variant="ghost" size="sm" className="p-0 h-auto text-primary" onClick={() => navigate('/history')}>
               Lihat Riwayat
             </Button>
          </div>
        </Card>

        <Card>
          <div className="flex justify-between items-start">
            <div>
              <p className="text-gray-500 text-sm font-medium">Siswa</p>
              <h3 className="text-lg font-bold mt-2 text-gray-900">{stats.studentName}</h3>
            </div>
            <div className="bg-blue-50 p-2 rounded-lg">
              <div className="h-6 w-6 rounded-full bg-primary/20 flex items-center justify-center text-xs font-bold text-primary">
                {stats.studentName.charAt(0)}
              </div>
            </div>
          </div>
          <p className="text-sm mt-4 text-gray-500">Kelas {stats.studentClass}</p>
        </Card>
      </div>
    </div>
  );
};

export default Dashboard;
