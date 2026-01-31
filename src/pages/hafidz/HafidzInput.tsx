import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Save, ArrowLeft, Book, History } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Card } from '../../components/ui/Card';
import { supabase } from '../../lib/supabase';
import { quranSurahs } from '../../lib/quranData';
import toast from 'react-hot-toast';

interface Student {
  id: string;
  full_name: string;
  class_name: string;
}

const HafidzInput = () => {
  const navigate = useNavigate();
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  
  // State for max verse limits
  const [maxAyatStart, setMaxAyatStart] = useState<number>(286); // Default Al-Baqarah
  const [maxAyatEnd, setMaxAyatEnd] = useState<number>(286);

  const [formData, setFormData] = useState({
    studentId: '',
    date: new Date().toISOString().split('T')[0],
    type: 'ziyadah', // ziyadah or murajaah
    juz: '',
    surah_start: 'Al-Fatihah',
    ayat_start: '',
    surah_end: 'Al-Fatihah',
    ayat_end: '',
    score: 'A',
    notes: ''
  });

  useEffect(() => {
    fetchStudents();
  }, []);

  // Update maxAyat and suggest Juz when surah changes
  useEffect(() => {
    const surah = quranSurahs.find(s => s.name === formData.surah_start);
    if (surah) {
        setMaxAyatStart(surah.totalAyat);
        // Automatically suggest Juz based on Surah Start
        // We use juzStart as a simple approximation
        setFormData(prev => ({ ...prev, juz: surah.juzStart.toString() }));
    }
  }, [formData.surah_start]);

  useEffect(() => {
    const surah = quranSurahs.find(s => s.name === formData.surah_end);
    if (surah) {
        setMaxAyatEnd(surah.totalAyat);
    }
  }, [formData.surah_end]);

  const fetchStudents = async () => {
    try {
      const { data, error } = await supabase
        .from('students')
        .select('id, full_name, class_name')
        .order('class_name', { ascending: true });
      
      if (error) throw error;
      setStudents(data || []);
    } catch (error) {
      console.error('Error fetching students:', error);
      toast.error('Gagal memuat data santri');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.studentId) {
        toast.error('Pilih santri terlebih dahulu');
        return;
    }

    if (formData.juz) {
        const juzVal = parseInt(formData.juz);
        if (juzVal < 1 || juzVal > 30) {
            toast.error('Juz harus antara 1 sampai 30');
            return;
        }
    }

    // Validate Ayah numbers against Surah limits
    if (formData.ayat_start) {
        const val = parseInt(formData.ayat_start);
        if (val > maxAyatStart) {
            toast.error(`Ayat mulai melebihi batas surah ${formData.surah_start} (${maxAyatStart} ayat)`);
            return;
        }
    }

    if (formData.ayat_end) {
        const val = parseInt(formData.ayat_end);
        if (val > maxAyatEnd) {
            toast.error(`Ayat akhir melebihi batas surah ${formData.surah_end} (${maxAyatEnd} ayat)`);
            return;
        }
    }

    setSubmitting(true);
    try {
      const { error } = await supabase
        .from('hafidz_records')
        .insert({
          student_id: formData.studentId,
          date: formData.date,
          type: formData.type,
          juz: formData.juz ? parseInt(formData.juz) : null,
          surah_start: formData.surah_start,
          ayat_start: formData.ayat_start ? parseInt(formData.ayat_start) : null,
          surah_end: formData.surah_end,
          ayat_end: formData.ayat_end ? parseInt(formData.ayat_end) : null,
          score: formData.score,
          notes: formData.notes
        });

      if (error) throw error;
      
      toast.success('Setoran berhasil disimpan!');
      navigate('/hafidz');
    } catch (error: any) {
      toast.error('Gagal menyimpan setoran: ' + error.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" onClick={() => navigate('/hafidz')}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <h1 className="text-2xl font-bold text-gray-900">Input Setoran Hafalan</h1>
      </div>

      <Card>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">Nama Santri</label>
                <select
                className="w-full rounded-lg border border-gray-300 px-4 py-3 text-gray-900 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                value={formData.studentId}
                onChange={(e) => setFormData({...formData, studentId: e.target.value})}
                required
                >
                <option value="">-- Pilih Santri --</option>
                {students.map(s => (
                    <option key={s.id} value={s.id}>
                    {s.full_name} ({s.class_name})
                    </option>
                ))}
                </select>
                {students.length === 0 && !loading && (
                    <p className="text-xs text-red-500 mt-1">
                        Belum ada data santri. Hubungi Admin untuk menambah siswa.
                    </p>
                )}
            </div>

            <Input
                label="Tanggal Setoran"
                type="date"
                value={formData.date}
                onChange={(e) => setFormData({...formData, date: e.target.value})}
                required
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700">Jenis Setoran</label>
            <div className="flex gap-4">
                <label className={`flex-1 p-3 rounded-lg border cursor-pointer transition-colors ${formData.type === 'ziyadah' ? 'bg-green-50 border-green-500 text-green-700' : 'bg-gray-50 border-gray-200'}`}>
                    <input 
                        type="radio" 
                        name="type" 
                        value="ziyadah" 
                        className="hidden" 
                        checked={formData.type === 'ziyadah'}
                        onChange={(e) => setFormData({...formData, type: e.target.value})}
                    />
                    <div className="flex items-center justify-center gap-2 font-bold">
                        <Book className="h-4 w-4" /> Ziyadah (Hafalan Baru)
                    </div>
                </label>
                <label className={`flex-1 p-3 rounded-lg border cursor-pointer transition-colors ${formData.type === 'murajaah' ? 'bg-blue-50 border-blue-500 text-blue-700' : 'bg-gray-50 border-gray-200'}`}>
                    <input 
                        type="radio" 
                        name="type" 
                        value="murajaah" 
                        className="hidden" 
                        checked={formData.type === 'murajaah'}
                        onChange={(e) => setFormData({...formData, type: e.target.value})}
                    />
                    <div className="flex items-center justify-center gap-2 font-bold">
                        <History className="h-4 w-4" /> Murajaah (Mengulang)
                    </div>
                </label>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
             <Input
                label="Juz (1-30)"
                type="number"
                placeholder="30"
                min={1}
                max={30}
                value={formData.juz}
                onChange={(e) => setFormData({...formData, juz: e.target.value})}
             />
             <div className="md:col-span-2">
                 {/* Placeholder for spacing */}
             </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-4 p-4 bg-gray-50 rounded-lg border border-gray-200">
                <h3 className="font-bold text-gray-700 border-b pb-2">Mulai</h3>
                <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-700">Nama Surah</label>
                    <select
                        className="w-full rounded-lg border border-gray-300 px-4 py-3 text-gray-900 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                        value={formData.surah_start}
                        onChange={(e) => setFormData({...formData, surah_start: e.target.value})}
                    >
                        {quranSurahs.map(s => (
                            <option key={s.number} value={s.name}>{s.number}. {s.name}</option>
                        ))}
                    </select>
                </div>
                <Input
                    label={`Ayat (1-${maxAyatStart})`}
                    type="number"
                    placeholder="1"
                    min={1}
                    max={maxAyatStart}
                    value={formData.ayat_start}
                    onChange={(e) => setFormData({...formData, ayat_start: e.target.value})}
                />
            </div>
            <div className="space-y-4 p-4 bg-gray-50 rounded-lg border border-gray-200">
                <h3 className="font-bold text-gray-700 border-b pb-2">Sampai</h3>
                <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-700">Nama Surah</label>
                    <select
                        className="w-full rounded-lg border border-gray-300 px-4 py-3 text-gray-900 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                        value={formData.surah_end}
                        onChange={(e) => setFormData({...formData, surah_end: e.target.value})}
                    >
                        {quranSurahs.map(s => (
                            <option key={s.number} value={s.name}>{s.number}. {s.name}</option>
                        ))}
                    </select>
                </div>
                <Input
                    label={`Ayat (1-${maxAyatEnd})`}
                    type="number"
                    placeholder="10"
                    min={1}
                    max={maxAyatEnd}
                    value={formData.ayat_end}
                    onChange={(e) => setFormData({...formData, ayat_end: e.target.value})}
                />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">Nilai / Predikat</label>
                <select
                    className="w-full rounded-lg border border-gray-300 px-4 py-3 text-gray-900 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                    value={formData.score}
                    onChange={(e) => setFormData({...formData, score: e.target.value})}
                >
                    <option value="A">A (Sangat Lancar)</option>
                    <option value="B">B (Lancar)</option>
                    <option value="C">C (Kurang Lancar)</option>
                    <option value="D">D (Belum Lancar)</option>
                </select>
            </div>
            
            <Input
                label="Catatan Ustadz"
                placeholder="Komentar atau saran..."
                value={formData.notes}
                onChange={(e) => setFormData({...formData, notes: e.target.value})}
            />
          </div>

          <div className="pt-4 flex justify-end gap-3">
            <Button type="button" variant="ghost" onClick={() => navigate('/hafidz')}>
              Batal
            </Button>
            <Button type="submit" isLoading={submitting}>
              <Save className="h-4 w-4 mr-2" />
              Simpan Setoran
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
};

export default HafidzInput;
