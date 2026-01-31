import React, { useState, useEffect } from 'react';
import { Utensils, Calendar, CheckCircle, Info, Plus, Pencil, Trash2, Save, X } from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

interface MbgMenu {
  id: string;
  day: string;
  menu_items: string;
  week_start_date?: string;
}

const ProgramMBG = () => {
  const { profile } = useAuth();
  const isAdmin = profile?.role === 'admin';
  
  const [menus, setMenus] = useState<MbgMenu[]>([]);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [currentId, setCurrentId] = useState<string | null>(null);
  
  const [formData, setFormData] = useState({
    day: 'Senin',
    menu_items: ''
  });

  useEffect(() => {
    fetchMenus();
  }, []);

  const fetchMenus = async () => {
    try {
      const { data, error } = await supabase
        .from('mbg_menus')
        .select('*')
        .order('day', { ascending: false }); // Sort manually later since day is text
      
      if (error) throw error;
      
      // Sort days manually
      const dayOrder = { 'Senin': 1, 'Selasa': 2, 'Rabu': 3, 'Kamis': 4, 'Jumat': 5, 'Sabtu': 6, 'Minggu': 7 };
      const sortedData = (data || []).sort((a, b) => {
        return (dayOrder[a.day as keyof typeof dayOrder] || 0) - (dayOrder[b.day as keyof typeof dayOrder] || 0);
      });

      setMenus(sortedData);
    } catch (error: any) {
      console.error('Error fetching MBG menus:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (menu: MbgMenu) => {
    setFormData({
      day: menu.day,
      menu_items: menu.menu_items
    });
    setCurrentId(menu.id);
    setIsEditing(true);
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Apakah Anda yakin ingin menghapus menu ini?')) return;

    try {
      const { error } = await supabase
        .from('mbg_menus')
        .delete()
        .eq('id', id);

      if (error) throw error;
      
      toast.success('Menu berhasil dihapus');
      fetchMenus();
    } catch (error: any) {
      toast.error('Gagal menghapus menu: ' + error.message);
    }
  };

  const resetForm = () => {
    setFormData({
      day: 'Senin',
      menu_items: ''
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
          .from('mbg_menus')
          .update(formData)
          .eq('id', currentId);
        
        if (error) throw error;
        toast.success('Menu berhasil diperbarui');
      } else {
        // Check if day already exists
        const existing = menus.find(m => m.day === formData.day);
        if (existing) {
            if(!window.confirm(`Menu untuk hari ${formData.day} sudah ada. Apakah Anda ingin menimpanya? (Ini akan menambahkan entry baru)`)) {
                return;
            }
        }

        // Create
        const { error } = await supabase
          .from('mbg_menus')
          .insert(formData);
        
        if (error) throw error;
        toast.success('Menu berhasil ditambahkan');
      }
      
      resetForm();
      fetchMenus();
    } catch (error: any) {
      toast.error('Gagal menyimpan menu: ' + error.message);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
            <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                <Utensils className="h-8 w-8 text-primary" />
                Program MBG
            </h1>
            <p className="text-gray-500">Makan Bergizi Gratis - Program Pemerintah Indonesia</p>
        </div>
        <div className="flex items-center gap-2">
            <Badge variant="success" className="px-4 py-2 text-sm">
                <CheckCircle className="h-4 w-4 mr-2" />
                Program Aktif
            </Badge>
        </div>
      </div>

      <div className="bg-gradient-to-r from-blue-500 to-blue-600 rounded-2xl p-8 text-white shadow-lg">
        <h2 className="text-2xl font-bold mb-4">Tentang Program MBG</h2>
        <p className="text-blue-50 leading-relaxed max-w-3xl">
            Program Makan Bergizi Gratis (MBG) adalah inisiatif pemerintah untuk meningkatkan status gizi anak sekolah. 
            Setiap siswa akan mendapatkan paket makan siang bergizi setiap hari sekolah untuk mendukung tumbuh kembang dan konsentrasi belajar.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="p-6">
            <div className="flex items-center justify-between mb-4 border-b border-gray-100 pb-4">
                <div className="flex items-center gap-3">
                    <Calendar className="h-6 w-6 text-primary" />
                    <h3 className="text-lg font-bold text-gray-900">Jadwal Menu Minggu Ini</h3>
                </div>
                {isAdmin && !isEditing && (
                    <Button size="sm" onClick={() => setIsEditing(true)}>
                        <Plus className="h-4 w-4 mr-1" /> Tambah Menu
                    </Button>
                )}
            </div>

            {isEditing && (
                <div className="mb-6 p-4 bg-blue-50 rounded-lg border border-blue-100">
                    <h4 className="font-bold text-gray-800 mb-3">{currentId ? 'Edit Menu' : 'Tambah Menu Baru'}</h4>
                    <form onSubmit={handleSubmit} className="space-y-3">
                        <div className="space-y-1">
                            <label className="text-xs font-bold text-gray-600">Hari</label>
                            <select
                                className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-primary focus:outline-none"
                                value={formData.day}
                                onChange={(e) => setFormData({...formData, day: e.target.value})}
                            >
                                {['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat'].map(day => (
                                    <option key={day} value={day}>{day}</option>
                                ))}
                            </select>
                        </div>
                        <Input 
                            label="Daftar Menu"
                            placeholder="Contoh: Nasi, Ayam, Sayur..."
                            value={formData.menu_items}
                            onChange={(e) => setFormData({...formData, menu_items: e.target.value})}
                            required
                        />
                        <div className="flex justify-end gap-2">
                            <Button type="button" variant="ghost" size="sm" onClick={resetForm}>Batal</Button>
                            <Button type="submit" size="sm">Simpan</Button>
                        </div>
                    </form>
                </div>
            )}

            <div className="space-y-4">
                {loading ? (
                    <div className="text-center py-4 text-gray-500">Memuat menu...</div>
                ) : menus.length === 0 ? (
                    <div className="text-center py-4 text-gray-500 italic">Belum ada menu yang diinput.</div>
                ) : (
                    menus.map((item) => (
                        <div key={item.id} className="group relative flex flex-col sm:flex-row sm:items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-blue-50 transition-colors">
                            {isAdmin && (
                                <div className="absolute top-2 right-2 hidden group-hover:flex gap-1">
                                    <button onClick={() => handleEdit(item)} className="p-1 text-blue-600 hover:bg-blue-100 rounded">
                                        <Pencil className="h-3 w-3" />
                                    </button>
                                    <button onClick={() => handleDelete(item.id)} className="p-1 text-red-600 hover:bg-red-100 rounded">
                                        <Trash2 className="h-3 w-3" />
                                    </button>
                                </div>
                            )}
                            <span className="font-bold text-gray-700 w-24">{item.day}</span>
                            <span className="text-sm text-gray-600 flex-1 pr-8">{item.menu_items}</span>
                        </div>
                    ))
                )}
            </div>
        </Card>

        <Card className="p-6">
            <div className="flex items-center gap-3 mb-4 border-b border-gray-100 pb-4">
                <Info className="h-6 w-6 text-orange-500" />
                <h3 className="text-lg font-bold text-gray-900">Informasi Gizi & Alergi</h3>
            </div>
            <div className="space-y-4">
                <div className="p-4 bg-orange-50 text-orange-800 rounded-lg border border-orange-100 text-sm">
                    <strong>Penting:</strong> Jika anak Anda memiliki alergi makanan tertentu (seperti kacang, seafood, laktosa, dll), mohon segera laporkan kepada Wali Kelas atau melalui menu Pengaturan.
                </div>
                
                <h4 className="font-bold text-gray-800 mt-4">Standar Gizi per Porsi:</h4>
                <ul className="list-disc list-inside text-gray-600 space-y-2 ml-2">
                    <li>Karbohidrat: 60-70 gram</li>
                    <li>Protein: 15-20 gram</li>
                    <li>Lemak: 20-25 gram</li>
                    <li>Serat: 5-10 gram</li>
                    <li>Kalori Total: ~600-700 kkal</li>
                </ul>
            </div>
        </Card>
      </div>
    </div>
  );
};

export default ProgramMBG;
