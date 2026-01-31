import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Filter, ArrowLeft, BookOpen, Trash2 } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { supabase } from '../../lib/supabase';
import toast from 'react-hot-toast';

interface Record {
  id: string;
  date: string;
  type: 'ziyadah' | 'murajaah';
  juz: number;
  surah_start: string;
  ayat_start: number;
  surah_end: string;
  ayat_end: number;
  score: string;
  student: {
    full_name: string;
    class_name: string;
  };
}

const HafidzHistory = () => {
  const navigate = useNavigate();
  const [records, setRecords] = useState<Record[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('all');

  useEffect(() => {
    fetchRecords();
  }, []);

  const fetchRecords = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('hafidz_records')
        .select(`
            *,
            student:students(full_name, class_name)
        `)
        .order('date', { ascending: false })
        .order('created_at', { ascending: false });

      if (error) {
        if (error.code === '42P01') {
            // Table doesn't exist yet, just ignore
            setRecords([]);
            return;
        }
        throw error;
      }
      setRecords(data || []);
    } catch (error: any) {
      console.error('Error fetching records:', error);
      toast.error('Gagal memuat riwayat hafalan');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
      if (!confirm('Hapus riwayat setoran ini?')) return;
      try {
          const { error } = await supabase.from('hafidz_records').delete().eq('id', id);
          if (error) throw error;
          toast.success('Riwayat dihapus');
          setRecords(records.filter(r => r.id !== id));
      } catch (error: any) {
          toast.error('Gagal menghapus: ' + error.message);
      }
  };

  const filteredRecords = records.filter(record => {
    const matchesSearch = 
      record.student.full_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      record.student.class_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (record.surah_start && record.surah_start.toLowerCase().includes(searchTerm.toLowerCase()));
    
    const matchesType = filterType === 'all' || record.type === filterType;

    return matchesSearch && matchesType;
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" onClick={() => navigate('/hafidz')}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <h1 className="text-2xl font-bold text-gray-900">Riwayat Setoran Hafalan</h1>
      </div>

      <Card>
        <div className="flex flex-col md:flex-row gap-4 mb-6">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input 
              className="pl-9 pr-4 py-2 border border-gray-300 rounded-lg text-sm w-full focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
              placeholder="Cari santri, kelas, atau surah..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="flex items-center gap-2">
            <Filter className="h-4 w-4 text-gray-500" />
            <select 
              className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
            >
              <option value="all">Semua Jenis</option>
              <option value="ziyadah">Ziyadah</option>
              <option value="murajaah">Murajaah</option>
            </select>
          </div>
        </div>

        {loading ? (
          <div className="text-center py-8 text-gray-500">Memuat data...</div>
        ) : filteredRecords.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            {searchTerm ? 'Tidak ada data yang cocok' : 'Belum ada riwayat setoran'}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-gray-50 text-gray-600 font-medium border-b border-gray-200">
                <tr>
                  <th className="px-6 py-4">Tanggal</th>
                  <th className="px-6 py-4">Santri</th>
                  <th className="px-6 py-4">Jenis</th>
                  <th className="px-6 py-4">Hafalan</th>
                  <th className="px-6 py-4">Nilai</th>
                  <th className="px-6 py-4 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredRecords.map((record) => (
                  <tr key={record.id} className="hover:bg-gray-50/50">
                    <td className="px-6 py-4 text-gray-500">
                        {new Date(record.date).toLocaleDateString('id-ID')}
                    </td>
                    <td className="px-6 py-4">
                      <div className="font-medium text-gray-900">{record.student.full_name}</div>
                      <div className="text-xs text-gray-500">{record.student.class_name}</div>
                    </td>
                    <td className="px-6 py-4">
                        <Badge variant={record.type === 'ziyadah' ? 'success' : 'default'} className={record.type === 'ziyadah' ? 'bg-green-100 text-green-800' : 'bg-blue-100 text-blue-800'}>
                            {record.type === 'ziyadah' ? 'Ziyadah' : 'Murajaah'}
                        </Badge>
                    </td>
                    <td className="px-6 py-4">
                        <div className="text-sm text-gray-900 font-medium">
                            {record.surah_start} {record.ayat_start ? `:${record.ayat_start}` : ''} 
                            {(record.surah_end && record.surah_end !== record.surah_start) ? ` - ${record.surah_end}` : ''}
                            {record.ayat_end ? `:${record.ayat_end}` : ''}
                        </div>
                        <div className="text-xs text-gray-500">
                            Juz {record.juz || '-'}
                        </div>
                    </td>
                    <td className="px-6 py-4">
                        <span className={`inline-flex items-center justify-center w-8 h-8 rounded-full font-bold text-sm ${
                            record.score === 'A' ? 'bg-green-100 text-green-700' :
                            record.score === 'B' ? 'bg-blue-100 text-blue-700' :
                            record.score === 'C' ? 'bg-yellow-100 text-yellow-700' :
                            'bg-red-100 text-red-700'
                        }`}>
                            {record.score}
                        </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                        <Button variant="ghost" size="sm" onClick={() => handleDelete(record.id)} className="text-red-500 hover:text-red-700 hover:bg-red-50">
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

export default HafidzHistory;
