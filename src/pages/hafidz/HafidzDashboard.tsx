import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { BookOpen, TrendingUp, History, Plus } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../context/AuthContext';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const HafidzDashboard = () => {
  const navigate = useNavigate();
  const { profile } = useAuth();
  const [stats, setStats] = useState({
    totalStudents: 0,
    totalZiyadah: 0,
    totalMurajaah: 0,
    topStudent: '-'
  });
  const [chartData, setChartData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      // Fetch records
      const { data: records, error } = await supabase
        .from('hafidz_records')
        .select('id, type, juz, surah_start, student:students(full_name)')
        .order('date', { ascending: false });

      if (error) {
        if (error.code === '42P01') {
          console.log('Table hafidz_records not found');
          return;
        }
        throw error;
      }

      if (records) {
        const ziyadah = records.filter(r => r.type === 'ziyadah').length;
        const murajaah = records.filter(r => r.type === 'murajaah').length;
        
        // Process data for chart: Total Juz per Student (Top 5)
        const studentProgress: Record<string, { count: number, juz: Set<number>, lastSurah: string }> = {};
        
        records.forEach((r: any) => {
          if (r.student?.full_name) {
             const name = r.student.full_name;
             if (!studentProgress[name]) {
                 studentProgress[name] = { count: 0, juz: new Set(), lastSurah: '' };
             }
             
             if (r.type === 'ziyadah') {
                 studentProgress[name].count += 1;
                 if (r.juz) studentProgress[name].juz.add(r.juz);
                 if (!studentProgress[name].lastSurah) studentProgress[name].lastSurah = r.surah_start;
             }
          }
        });

        const chart = Object.entries(studentProgress)
          .map(([name, data]) => ({ 
              name, 
              setoran: data.count, 
              totalJuz: data.juz.size,
              lastSurah: data.lastSurah || '-'
          }))
          .sort((a, b) => b.totalJuz - a.totalJuz) // Sort by Total Juz
          .slice(0, 5);

        setChartData(chart);
        
        setStats({
          totalStudents: new Set(records.map(r => (r as any).student?.full_name)).size,
          totalZiyadah: ziyadah,
          totalMurajaah: murajaah,
          topStudent: chart[0]?.name || '-'
        });
      }
    } catch (error) {
      console.error('Error fetching hafidz stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const isAdmin = profile?.role === 'admin' || profile?.role === 'teacher';

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
            <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                <BookOpen className="h-8 w-8 text-primary" />
                HafidzPro Dashboard
            </h1>
            <p className="text-gray-500">Manajemen Hafalan Al-Qur'an Santri</p>
        </div>
        
        {isAdmin && (
            <Button onClick={() => navigate('/hafidz/input')}>
            <Plus className="h-4 w-4 mr-2" />
            Input Setoran
            </Button>
        )}
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="bg-gradient-to-br from-green-50 to-green-100 border-green-200">
            <div className="flex items-center gap-4">
                <div className="p-3 bg-green-200 rounded-full text-green-700">
                    <TrendingUp className="h-6 w-6" />
                </div>
                <div>
                    <p className="text-sm font-medium text-green-800">Total Setoran Ziyadah</p>
                    <h3 className="text-2xl font-bold text-green-900">{stats.totalZiyadah}</h3>
                </div>
            </div>
        </Card>

        <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200">
            <div className="flex items-center gap-4">
                <div className="p-3 bg-blue-200 rounded-full text-blue-700">
                    <History className="h-6 w-6" />
                </div>
                <div>
                    <p className="text-sm font-medium text-blue-800">Total Setoran Murajaah</p>
                    <h3 className="text-2xl font-bold text-blue-900">{stats.totalMurajaah}</h3>
                </div>
            </div>
        </Card>

        <Card className="bg-gradient-to-br from-purple-50 to-purple-100 border-purple-200">
            <div className="flex items-center gap-4">
                <div className="p-3 bg-purple-200 rounded-full text-purple-700">
                    <BookOpen className="h-6 w-6" />
                </div>
                <div>
                    <p className="text-sm font-medium text-purple-800">Santri Aktif</p>
                    <h3 className="text-2xl font-bold text-purple-900">{stats.totalStudents}</h3>
                </div>
            </div>
        </Card>
      </div>

      {/* Charts & Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
            <div className="flex justify-between items-center mb-6">
                <h3 className="font-bold text-gray-900">Santri Terrajin (Top 5)</h3>
            </div>
            <div className="h-64">
                {chartData.length > 0 ? (
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={chartData}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey="name" fontSize={12} />
                            <YAxis allowDecimals={false} />
                            <Tooltip 
                                content={({ active, payload, label }) => {
                                    if (active && payload && payload.length) {
                                        const data = payload[0].payload;
                                        return (
                                            <div className="bg-white p-3 border border-gray-200 shadow-lg rounded-lg">
                                                <p className="font-bold text-gray-900">{label}</p>
                                                <p className="text-sm text-gray-600">Total Juz: {data.totalJuz}</p>
                                                <p className="text-sm text-gray-600">Setoran: {data.setoran}x</p>
                                                <p className="text-sm text-gray-600">Terakhir: {data.lastSurah}</p>
                                                {data.totalJuz >= 30 && (
                                                    <span className="mt-2 inline-block px-2 py-1 bg-yellow-100 text-yellow-800 text-xs rounded-full font-bold">
                                                        Mutqin 30 Juz
                                                    </span>
                                                )}
                                            </div>
                                        );
                                    }
                                    return null;
                                }}
                            />
                            <Bar dataKey="totalJuz" fill="#0D9488" name="Total Juz" radius={[4, 4, 0, 0]} />
                        </BarChart>
                    </ResponsiveContainer>
                ) : (
                    <div className="h-full flex items-center justify-center bg-gray-50 rounded-lg border border-dashed border-gray-300">
                        <p className="text-gray-400">Belum ada data grafik</p>
                    </div>
                )}
            </div>
        </Card>

        <Card>
            <div className="flex justify-between items-center mb-4">
                <h3 className="font-bold text-gray-900">Menu Cepat</h3>
                <Button variant="ghost" size="sm" onClick={() => navigate('/hafidz/history')}>
                    Lihat Semua Riwayat
                </Button>
            </div>
            <div className="grid grid-cols-1 gap-4">
                <div className="p-4 bg-orange-50 rounded-xl border border-orange-100">
                    <h4 className="font-bold text-orange-800 mb-2">Target Hafalan</h4>
                    <p className="text-sm text-orange-700">
                        Pastikan setiap santri menyetorkan hafalan minimal 1 halaman per hari untuk mencapai target 30 Juz.
                    </p>
                </div>
                <Button variant="outline" className="w-full justify-between" onClick={() => navigate('/hafidz/history')}>
                    <span>Riwayat Lengkap</span>
                    <History className="h-4 w-4" />
                </Button>
            </div>
        </Card>
      </div>
    </div>
  );
};

export default HafidzDashboard;
