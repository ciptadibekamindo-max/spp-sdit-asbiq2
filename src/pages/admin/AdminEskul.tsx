import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Trophy, Plus, Pencil, Trash2, Save, X } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Card } from '../../components/ui/Card';
import { supabase } from '../../lib/supabase';
import toast from 'react-hot-toast';

interface Eskul {
  id: string;
  name: string;
  day: string;
  time_start: string;
  time_end: string;
  coach: string;
}

const AdminEskul = () => {
  const navigate = useNavigate();
  const [eskuls, setEskuls] = useState<Eskul[]>([]);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [currentId, setCurrentId] = useState<string | null>(null);
  
  const [formData, setFormData] = useState({
    name: '',
    day: 'Senin',
    time_start: '',
    time_end: '',
    coach: ''
  });

  useEffect(() => {
    fetchEskuls();
  }, []);

  const fetchEskuls = async () => {
    try {
      const { data, error } = await supabase
        .from('extracurriculars')
        .select('*')
        .order('day', { ascending: true });
      
      if (error) throw error;
      setEskuls(data || []);
    } catch (error: any) {
      console.error('Error fetching eskuls:', error);
      toast.error('Gagal memuat data eskul');
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (eskul: Eskul) => {
    setFormData({
      name: eskul.name,
      day: eskul.day,
      time_start: eskul.time_start,
      time_end: eskul.time_end,
      coach: eskul.coach
    });
    setCurrentId(eskul.id);
    setIsEditing(true);
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Apakah Anda yakin ingin menghapus kegiatan eskul ini?')) return;

    try {
      const { error } = await supabase
        .from('extracurriculars')
        .delete()
        .eq('id', id);

      if (error) throw error;
      
      toast.success('Data eskul berhasil dihapus');
      fetchEskuls();
    } catch (error: any) {
      toast.error('Gagal menghapus data: ' + error.message);
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      day: 'Senin',
      time_start: '',
      time_end: '',
      coach: ''
    });
    setCurrentId(null);
    setIsEditing(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      if (currentId) {
        // Update
        const { error } = await supabase
          .from('extracurriculars')
          .update(formData)
          .eq('id', currentId);
        
        if (error) throw error;
        toast.success('Data eskul berhasil diperbarui');
      } else {
        // Create
        const { error } = await supabase
          .from('extracurriculars')
          .insert(formData);
        
        if (error) throw error;
        toast.success('Data eskul berhasil ditambahkan');
      }
      
      resetForm();
      fetchEskuls();
    } catch (error: any) {
      toast.error('Gagal menyimpan data: ' + error.message);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
          <Trophy className="h-8 w-8 text-primary" />
          Manajemen Kegiatan Eskul
        </h1>
        {!isEditing && (
          <Button onClick={() => setIsEditing(true)}>
            <Plus className="h-4 w-4 mr-2" />
            Tambah Eskul
          </Button>
        )}
      </div>

      {isEditing && (
        <Card className="p-6 border-l-4 border-l-primary bg-gray-50">
          <h3 className="font-bold text-lg mb-4 text-gray-800">
            {currentId ? 'Edit Data Eskul' : 'Tambah Eskul Baru'}
          </h3>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                label="Nama Kegiatan"
                placeholder="Contoh: Pramuka"
                value={formData.name}
                onChange={(e) => setFormData({...formData, name: e.target.value})}
                required
              />
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">Hari</label>
                <select
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 text-gray-900 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                  value={formData.day}
                  onChange={(e) => setFormData({...formData, day: e.target.value})}
                >
                  {['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'].map(day => (
                    <option key={day} value={day}>{day}</option>
                  ))}
                </select>
              </div>
              <Input
                label="Jam Mulai"
                type="time"
                value={formData.time_start}
                onChange={(e) => setFormData({...formData, time_start: e.target.value})}
                required
              />
              <Input
                label="Jam Selesai"
                type="time"
                value={formData.time_end}
                onChange={(e) => setFormData({...formData, time_end: e.target.value})}
                required
              />
              <Input
                label="Pembina / Pelatih"
                placeholder="Contoh: Kak Budi"
                value={formData.coach}
                onChange={(e) => setFormData({...formData, coach: e.target.value})}
                required
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="ghost" onClick={resetForm}>
                <X className="h-4 w-4 mr-2" /> Batal
              </Button>
              <Button type="submit">
                <Save className="h-4 w-4 mr-2" /> Simpan
              </Button>
            </div>
          </form>
        </Card>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {loading ? (
          <div className="col-span-3 text-center py-8 text-gray-500">Memuat data...</div>
        ) : eskuls.length === 0 ? (
          <div className="col-span-3 text-center py-8 text-gray-500 bg-gray-50 rounded-lg border border-dashed">
            Belum ada data kegiatan eskul.
          </div>
        ) : (
          eskuls.map((eskul) => (
            <Card key={eskul.id} className="relative group hover:shadow-lg transition-all">
              <div className="absolute top-4 right-4 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                <button 
                  onClick={() => handleEdit(eskul)}
                  className="p-2 bg-white rounded-full shadow text-blue-600 hover:text-blue-700"
                  title="Edit"
                >
                  <Pencil className="h-4 w-4" />
                </button>
                <button 
                  onClick={() => handleDelete(eskul.id)}
                  className="p-2 bg-white rounded-full shadow text-red-600 hover:text-red-700"
                  title="Hapus"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
              
              <div className="flex items-start justify-between mb-4">
                <div className="p-3 rounded-xl bg-primary/10 text-primary">
                  <Trophy className="h-6 w-6" />
                </div>
                <span className="px-3 py-1 rounded-full text-xs font-bold bg-gray-100 text-gray-600">
                  {eskul.day}
                </span>
              </div>
              
              <h3 className="text-xl font-bold text-gray-900 mb-1">{eskul.name}</h3>
              <p className="text-gray-500 text-sm mb-4">Pembina: {eskul.coach}</p>
              
              <div className="pt-4 border-t border-gray-100 flex items-center justify-between text-sm">
                <span className="text-gray-500 font-medium">
                  {eskul.time_start.slice(0, 5)} - {eskul.time_end.slice(0, 5)}
                </span>
              </div>
            </Card>
          ))
        )}
      </div>
    </div>
  );
};

export default AdminEskul;
