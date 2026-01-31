import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Save, ArrowLeft } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Card } from '../components/ui/Card';
import { supabase } from '../lib/supabase';
import toast from 'react-hot-toast';

const EditStudent = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const [submitting, setSubmitting] = useState(false);
  const [loading, setLoading] = useState(true);
  
  const [formData, setFormData] = useState({
    full_name: '',
    class_name: '',
    nis: '',
    guardian_id: ''
  });
  const [guardians, setGuardians] = useState<any[]>([]);

  useEffect(() => {
    fetchGuardians();
    if (id) fetchStudent();
  }, [id]);

  const fetchGuardians = async () => {
    const { data } = await supabase
      .from('profiles')
      .select('id, full_name, email') // email might not be directly in profiles if not synced, but let's try full_name
      .in('role', ['user', 'guardian']);
    setGuardians(data || []);
  };

  const fetchStudent = async () => {
    try {
      const { data, error } = await supabase
        .from('students')
        .select('*')
        .eq('id', id)
        .single();
      
      if (error) throw error;
      if (data) {
          setFormData({
              full_name: data.full_name,
              class_name: data.class_name,
              nis: data.nis || '',
              guardian_id: data.guardian_id || ''
          });
      }
    } catch (error: any) {
      toast.error('Gagal memuat data siswa');
      navigate('/admin/students');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.full_name || !formData.class_name || !formData.nis) {
      toast.error('Mohon lengkapi data siswa');
      return;
    }

    setSubmitting(true);
    try {
      const { error } = await supabase
        .from('students')
        .update({
          full_name: formData.full_name,
          class_name: formData.class_name,
          nis: formData.nis,
          guardian_id: formData.guardian_id || null // Handle empty string as null
        })
        .eq('id', id);

      if (error) throw error;
      
      toast.success('Data siswa berhasil diperbarui!');
      navigate('/admin/students');
    } catch (error: any) {
      toast.error('Gagal memperbarui siswa: ' + error.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div className="p-8 text-center">Loading...</div>;

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" onClick={() => navigate('/admin/students')}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <h1 className="text-2xl font-bold text-gray-900">Edit Data Siswa</h1>
      </div>

      <Card>
        <form onSubmit={handleSubmit} className="space-y-6">
          <Input
            label="Nama Lengkap"
            placeholder="Contoh: Ahmad Dahlan"
            value={formData.full_name}
            onChange={(e) => setFormData({...formData, full_name: e.target.value})}
            required
          />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Input
              label="NIS (Nomor Induk Siswa)"
              placeholder="12345678"
              value={formData.nis}
              onChange={(e) => setFormData({...formData, nis: e.target.value})}
              required
            />
            
            <Input
              label="Kelas"
              placeholder="Contoh: 1A"
              value={formData.class_name}
              onChange={(e) => setFormData({...formData, class_name: e.target.value})}
              required
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700">Wali Murid (Akun User)</label>
            <select
                className="w-full rounded-lg border border-gray-300 px-4 py-3 text-gray-900 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                value={formData.guardian_id}
                onChange={(e) => setFormData({...formData, guardian_id: e.target.value})}
            >
                <option value="">-- Pilih Wali Murid --</option>
                {guardians.map(g => (
                    <option key={g.id} value={g.id}>
                        {g.full_name} {g.email ? `(${g.email})` : ''}
                    </option>
                ))}
            </select>
            <p className="text-xs text-gray-500">
                Pautkan siswa ini dengan akun wali murid agar data muncul di dashboard mereka.
            </p>
          </div>

          <div className="pt-4 flex justify-end gap-3">
            <Button type="button" variant="ghost" onClick={() => navigate('/admin/students')}>
              Batal
            </Button>
            <Button type="submit" isLoading={submitting}>
              <Save className="h-4 w-4 mr-2" />
              Simpan Perubahan
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
};

export default EditStudent;
