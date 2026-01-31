import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Search, Trash2, UserPlus, Shield, User } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { supabase } from '../lib/supabase';
import toast from 'react-hot-toast';

interface Profile {
  id: string;
  full_name: string;
  role: 'admin' | 'user' | 'teacher';
  created_at?: string;
}

const AdminUsers = () => {
  const navigate = useNavigate();
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentUser, setCurrentUser] = useState<string | null>(null);

  useEffect(() => {
    getCurrentUser();
    fetchProfiles();
  }, []);

  const getCurrentUser = async () => {
    const { data } = await supabase.auth.getUser();
    setCurrentUser(data.user?.id || null);
  };

  const fetchProfiles = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .order('full_name', { ascending: true });

      if (error) throw error;
      setProfiles(data || []);
    } catch (error: any) {
      console.error('Error fetching profiles:', error);
      toast.error('Gagal memuat data pengguna');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (id === currentUser) {
      toast.error('Anda tidak dapat menghapus akun sendiri');
      return;
    }

    if (!confirm('Apakah Anda yakin ingin menghapus pengguna ini?')) return;

    try {
      // Note: Deleting from profiles doesn't delete from auth.users automatically
      // without a trigger or admin API. This just removes the profile data.
      const { error } = await supabase
        .from('profiles')
        .delete()
        .eq('id', id);

      if (error) throw error;
      toast.success('Data pengguna berhasil dihapus');
      setProfiles(profiles.filter(p => p.id !== id));
    } catch (error: any) {
      toast.error('Gagal menghapus pengguna: ' + error.message);
    }
  };

  const toggleRole = async (profile: Profile) => {
    if (profile.id === currentUser) {
      toast.error('Anda tidak dapat mengubah role sendiri');
      return;
    }

    const nextRole = {
      'user': 'teacher',
      'teacher': 'admin',
      'admin': 'user'
    };
    
    const newRole = nextRole[profile.role] || 'user';
    const confirmMsg = `Ubah role ${profile.full_name} menjadi ${newRole === 'teacher' ? 'Ustadz' : newRole}?`;
    
    if (!confirm(confirmMsg)) return;

    try {
      const { error } = await supabase
        .from('profiles')
        .update({ role: newRole })
        .eq('id', profile.id);

      if (error) throw error;
      
      toast.success(`Role berhasil diubah menjadi ${newRole}`);
      setProfiles(profiles.map(p => 
        p.id === profile.id ? { ...p, role: newRole } : p
      ));
    } catch (error: any) {
      toast.error('Gagal mengubah role: ' + error.message);
    }
  };

  const filteredProfiles = profiles.filter(profile => 
    profile.full_name?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h1 className="text-2xl font-bold text-gray-900">Manajemen Pengguna</h1>
        <Button onClick={() => navigate('/admin/users/create')}>
          <UserPlus className="h-4 w-4 mr-2" />
          Tambah User Baru
        </Button>
      </div>

      <Card>
        <div className="mb-6 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
          <input 
            className="pl-9 pr-4 py-2 border border-gray-300 rounded-lg text-sm w-full md:w-1/2 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
            placeholder="Cari nama pengguna..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        {loading ? (
          <div className="text-center py-8 text-gray-500">Memuat data...</div>
        ) : filteredProfiles.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            {searchTerm ? 'Tidak ada pengguna yang cocok' : 'Belum ada data pengguna'}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-gray-50 text-gray-600 font-medium border-b border-gray-200">
                <tr>
                  <th className="px-6 py-4">Nama Lengkap</th>
                  <th className="px-6 py-4">Role</th>
                  <th className="px-6 py-4 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredProfiles.map((profile) => (
                  <tr key={profile.id} className="hover:bg-gray-50/50">
                    <td className="px-6 py-4">
                      <div className="font-medium text-gray-900">{profile.full_name || 'Tanpa Nama'}</div>
                      <div className="text-xs text-gray-500 font-mono">{profile.id.slice(0, 8)}...</div>
                    </td>
                    <td className="px-6 py-4">
                      <Badge variant={profile.role === 'admin' ? 'success' : profile.role === 'teacher' ? 'warning' : 'default'}>
                        {profile.role === 'admin' ? (
                          <span className="flex items-center gap-1">
                            <Shield className="h-3 w-3" /> Admin
                          </span>
                        ) : profile.role === 'teacher' ? (
                          <span className="flex items-center gap-1">
                            <User className="h-3 w-3" /> Ustadz
                          </span>
                        ) : (
                          <span className="flex items-center gap-1">
                            <User className="h-3 w-3" /> User
                          </span>
                        )}
                      </Badge>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex justify-end gap-2">
                        <Button 
                          variant="ghost" 
                          size="sm"
                          onClick={() => toggleRole(profile)}
                          title="Ubah Role"
                          disabled={profile.id === currentUser}
                        >
                          <Shield className="h-4 w-4 text-blue-600" />
                        </Button>
                        <Button 
                          variant="ghost" 
                          size="sm"
                          className="text-red-600 hover:text-red-700 hover:bg-red-50"
                          onClick={() => handleDelete(profile.id)}
                          disabled={profile.id === currentUser}
                          title="Hapus User"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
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

export default AdminUsers;
