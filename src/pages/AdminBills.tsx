import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Search, Trash2, Filter } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Input } from '../components/ui/Input';
import { supabase } from '../lib/supabase';
import toast from 'react-hot-toast';

interface Bill {
  id: string;
  title: string;
  amount: number;
  type: string;
  status: 'pending' | 'paid' | 'overdue';
  due_date: string;
  student: {
    full_name: string;
    class_name: string;
  };
}

const AdminBills = () => {
  const navigate = useNavigate();
  const [bills, setBills] = useState<Bill[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('all');

  useEffect(() => {
    fetchBills();
  }, []);

  const fetchBills = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('bills')
        .select(`
          *,
          student:students(full_name, class_name)
        `)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setBills(data || []);
    } catch (error: any) {
      console.error('Error fetching bills:', error);
      toast.error('Gagal memuat data tagihan');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Apakah Anda yakin ingin menghapus tagihan ini?')) return;

    try {
      const { error } = await supabase
        .from('bills')
        .delete()
        .eq('id', id);

      if (error) throw error;
      toast.success('Tagihan berhasil dihapus');
      setBills(bills.filter(b => b.id !== id));
    } catch (error: any) {
      toast.error('Gagal menghapus tagihan: ' + error.message);
    }
  };

  const filteredBills = bills.filter(bill => {
    const matchesSearch = 
      bill.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      bill.student.full_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      bill.student.class_name.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = filterStatus === 'all' || bill.status === filterStatus;

    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h1 className="text-2xl font-bold text-gray-900">Data Tagihan SPP</h1>
        <Button onClick={() => navigate('/admin/create-bill')}>
          <Plus className="h-4 w-4 mr-2" />
          Buat Tagihan Baru
        </Button>
      </div>

      <Card>
        <div className="flex flex-col md:flex-row gap-4 mb-6">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input 
              className="pl-9 pr-4 py-2 border border-gray-300 rounded-lg text-sm w-full focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
              placeholder="Cari berdasarkan nama siswa, kelas, atau judul tagihan..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="flex items-center gap-2">
            <Filter className="h-4 w-4 text-gray-500" />
            <select 
              className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
            >
              <option value="all">Semua Status</option>
              <option value="pending">Belum Lunas</option>
              <option value="paid">Lunas</option>
              <option value="overdue">Terlambat</option>
            </select>
          </div>
        </div>

        {loading ? (
          <div className="text-center py-8 text-gray-500">Memuat data...</div>
        ) : filteredBills.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            {searchTerm ? 'Tidak ada data yang cocok dengan pencarian' : 'Belum ada data tagihan'}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-gray-50 text-gray-600 font-medium border-b border-gray-200">
                <tr>
                  <th className="px-6 py-4">Siswa</th>
                  <th className="px-6 py-4">Judul Tagihan</th>
                  <th className="px-6 py-4">Tipe</th>
                  <th className="px-6 py-4">Nominal</th>
                  <th className="px-6 py-4">Jatuh Tempo</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredBills.map((bill) => (
                  <tr key={bill.id} className="hover:bg-gray-50/50">
                    <td className="px-6 py-4">
                      <div className="font-medium text-gray-900">{bill.student.full_name}</div>
                      <div className="text-xs text-gray-500">{bill.student.class_name}</div>
                    </td>
                    <td className="px-6 py-4 font-medium">{bill.title}</td>
                    <td className="px-6 py-4 text-gray-500">{bill.type}</td>
                    <td className="px-6 py-4">Rp {bill.amount.toLocaleString('id-ID')}</td>
                    <td className="px-6 py-4 text-gray-500">
                      {new Date(bill.due_date).toLocaleDateString('id-ID')}
                    </td>
                    <td className="px-6 py-4">
                      {bill.status === 'paid' ? (
                        <Badge variant="success">Lunas</Badge>
                      ) : bill.status === 'overdue' ? (
                        <Badge variant="error">Terlambat</Badge>
                      ) : (
                        <Badge variant="warning">Belum Bayar</Badge>
                      )}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <Button 
                        variant="ghost" 
                        size="sm"
                        className="text-red-600 hover:text-red-700 hover:bg-red-50"
                        onClick={() => handleDelete(bill.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
};

export default AdminBills;
