import React, { useEffect, useState } from 'react';
import { Check, X, Search, ExternalLink, Plus } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';

interface PendingPayment {
  id: string;
  amount: number;
  created_at: string;
  proof_url: string;
  bill: {
    title: string;
    student: {
      full_name: string;
      class_name: string;
    }
  }
}

const AdminDashboard = () => {
  const navigate = useNavigate();
  const { profile } = useAuth(); // Get profile to check role
  const [payments, setPayments] = useState<PendingPayment[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Only fetch if user is admin
    if (profile?.role === 'admin') {
      fetchPendingPayments();
    } else {
      setLoading(false);
    }
  }, [profile]);

  const fetchPendingPayments = async () => {
    try {
      const { data, error } = await supabase
        .from('payments')
        .select(`
          id,
          amount,
          created_at,
          proof_url,
          bill:bills (
            title,
            student:students (
              full_name,
              class_name
            )
          )
        `)
        .eq('status', 'pending_verification')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setPayments((data as any) || []);
    } catch (error) {
      console.error('Error fetching admin data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleVerification = async (paymentId: string, status: 'verified' | 'rejected') => {
    try {
      const { error } = await supabase
        .from('payments')
        .update({ 
          status, 
          verified_at: new Date().toISOString(),
          verified_by: (await supabase.auth.getUser()).data.user?.id
        })
        .eq('id', paymentId);

      if (error) throw error;

      // If verified, update bill status to 'paid'
      if (status === 'verified') {
        const { data: payData } = await supabase
          .from('payments')
          .select('bill_id')
          .eq('id', paymentId)
          .single();
          
        if (payData) {
          await supabase
            .from('bills')
            .update({ status: 'paid' })
            .eq('id', payData.bill_id);
        }
      }

      // Remove from list
      setPayments(prev => prev.filter(p => p.id !== paymentId));
      alert(`Pembayaran berhasil ${status === 'verified' ? 'diverifikasi' : 'ditolak'}`);

    } catch (error) {
      console.error('Verification failed:', error);
      alert('Gagal memproses verifikasi');
    }
  };

  const getPublicUrl = (path: string) => {
    const { data } = supabase.storage.from('payment_proofs').getPublicUrl(path);
    return data.publicUrl;
  };

  if (loading) return <div className="p-8 text-center">Memuat data admin...</div>;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h1 className="text-2xl font-bold text-gray-900">Dashboard Admin TU</h1>
        <div className="flex gap-4 w-full sm:w-auto">
          <div className="relative flex-1 sm:flex-initial">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input 
              className="pl-9 pr-4 py-2 border border-gray-300 rounded-lg text-sm w-full sm:w-64 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
              placeholder="Cari siswa atau tagihan..."
            />
          </div>
          <Button onClick={() => navigate('/admin/create-bill')}>
            <Plus className="h-4 w-4 mr-2" />
            Buat Tagihan
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <p className="text-gray-500 text-sm font-medium">Perlu Verifikasi</p>
          <h3 className="text-3xl font-bold mt-2 text-yellow-600">{payments.length}</h3>
        </Card>
        {/* Placeholder stats */}
        <Card>
          <p className="text-gray-500 text-sm font-medium">Total Masuk (Bulan Ini)</p>
          <h3 className="text-3xl font-bold mt-2 text-green-600">Rp -</h3>
        </Card>
        <Card>
          <p className="text-gray-500 text-sm font-medium">Belum Lunas</p>
          <h3 className="text-3xl font-bold mt-2 text-red-600">-</h3>
        </Card>
      </div>

      <div className="space-y-4">
        <h2 className="text-lg font-bold text-gray-900">Verifikasi Pembayaran</h2>
        
        {payments.length === 0 ? (
          <Card className="p-8 text-center text-gray-500">
            Tidak ada pembayaran yang perlu diverifikasi.
          </Card>
        ) : (
          <div className="overflow-x-auto bg-white rounded-xl border border-gray-200 shadow-sm">
            <table className="w-full text-sm text-left">
              <thead className="bg-gray-50 text-gray-600 font-medium border-b border-gray-200">
                <tr>
                  <th className="px-6 py-4">Siswa</th>
                  <th className="px-6 py-4">Tagihan</th>
                  <th className="px-6 py-4">Jumlah</th>
                  <th className="px-6 py-4">Tanggal</th>
                  <th className="px-6 py-4">Bukti</th>
                  <th className="px-6 py-4 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {payments.map((item) => (
                  <tr key={item.id} className="hover:bg-gray-50/50">
                    <td className="px-6 py-4">
                      <div className="font-medium text-gray-900">{item.bill?.student?.full_name}</div>
                      <div className="text-xs text-gray-500">{item.bill?.student?.class_name}</div>
                    </td>
                    <td className="px-6 py-4 text-gray-600">{item.bill?.title}</td>
                    <td className="px-6 py-4 font-medium text-gray-900">Rp {item.amount.toLocaleString('id-ID')}</td>
                    <td className="px-6 py-4 text-gray-500">
                      {new Date(item.created_at).toLocaleDateString('id-ID')}
                    </td>
                    <td className="px-6 py-4">
                      <a 
                        href={getPublicUrl(item.proof_url)} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="text-primary hover:underline cursor-pointer flex items-center gap-1"
                      >
                        Lihat <ExternalLink className="h-3 w-3" />
                      </a>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex justify-end gap-2">
                        <Button 
                          size="sm" 
                          variant="success" 
                          className="bg-green-600 hover:bg-green-700 text-white"
                          onClick={() => handleVerification(item.id, 'verified')}
                        >
                          <Check className="h-4 w-4" />
                        </Button>
                        <Button 
                          size="sm" 
                          variant="danger"
                          onClick={() => handleVerification(item.id, 'rejected')}
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
