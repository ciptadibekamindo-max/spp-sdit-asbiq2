import React, { useEffect, useState } from 'react';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';

interface PaymentHistory {
  id: string;
  amount: number;
  payment_date: string;
  payment_method: string;
  status: 'pending_verification' | 'verified' | 'rejected';
  bill: {
    title: string;
  };
}

const History = () => {
  const { user } = useAuth();
  const [history, setHistory] = useState<PaymentHistory[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) fetchHistory();
  }, [user]);

  const fetchHistory = async () => {
    try {
      // Fetch payments joined with bills to get the bill title
      // Note: We need to go through students -> bills -> payments connection
      // But based on RLS, we can just select from payments if the policy is correct
      // Actually, we need to join bills to get the title.
      
      const { data, error } = await supabase
        .from('payments')
        .select(`
          id,
          amount,
          payment_date,
          payment_method,
          status,
          bill:bills(title)
        `)
        .order('payment_date', { ascending: false });

      if (error) throw error;
      setHistory((data as any) || []);
    } catch (error) {
      console.error('Error fetching history:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="p-8 text-center">Memuat riwayat...</div>;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Riwayat Pembayaran</h1>

      <div className="space-y-4">
        {history.length === 0 ? (
          <Card className="p-8 text-center text-gray-500">
            Belum ada riwayat pembayaran.
          </Card>
        ) : (
          history.map((item) => (
            <Card key={item.id} className="p-4" noPadding>
              <div className="flex justify-between items-center">
                <div>
                  <h3 className="font-bold text-gray-900">{item.bill?.title || 'Pembayaran SPP'}</h3>
                  <p className="text-sm text-gray-500">
                    {new Date(item.payment_date).toLocaleDateString('id-ID')} • {item.payment_method}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-bold text-gray-900">Rp {item.amount.toLocaleString('id-ID')}</p>
                  <div className="mt-1">
                    {item.status === 'verified' && <Badge variant="success">Terverifikasi</Badge>}
                    {item.status === 'pending_verification' && <Badge variant="warning">Menunggu Verifikasi</Badge>}
                    {item.status === 'rejected' && <Badge variant="error">Ditolak</Badge>}
                  </div>
                </div>
              </div>
            </Card>
          ))
        )}
      </div>
    </div>
  );
};

export default History;
