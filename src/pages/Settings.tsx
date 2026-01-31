import React, { useState, useEffect } from 'react';
import { User, Lock, Save } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Card } from '../components/ui/Card';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../lib/supabase';
import toast from 'react-hot-toast';

const Settings = () => {
  const { user, profile } = useAuth();
  const [activeTab, setActiveTab] = useState<'profile' | 'password'>('profile');
  
  // Profile State
  const [fullName, setFullName] = useState('');
  const [loadingProfile, setLoadingProfile] = useState(false);

  // Password State
  const [passwords, setPasswords] = useState({
    newPassword: '',
    confirmPassword: ''
  });
  const [loadingPass, setLoadingPass] = useState(false);

  useEffect(() => {
    if (profile) {
      setFullName(profile.full_name || '');
    }
  }, [profile]);

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoadingProfile(true);

    try {
      const { error } = await supabase
        .from('profiles')
        .update({ full_name: fullName })
        .eq('id', user?.id);

      if (error) throw error;
      toast.success('Profil berhasil diperbarui');
      
      // Update local storage or trigger context reload if needed
      // Ideally AuthContext should listen to changes or we manually update it
      // For now, next page load will reflect changes
    } catch (error: any) {
      toast.error(error.message || 'Gagal memperbarui profil');
    } finally {
      setLoadingProfile(false);
    }
  };

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (passwords.newPassword !== passwords.confirmPassword) {
      toast.error('Password konfirmasi tidak cocok');
      return;
    }
    if (passwords.newPassword.length < 6) {
      toast.error('Password minimal 6 karakter');
      return;
    }

    setLoadingPass(true);

    try {
      const { error } = await supabase.auth.updateUser({
        password: passwords.newPassword
      });

      if (error) throw error;
      toast.success('Password berhasil diubah');
      setPasswords({ newPassword: '', confirmPassword: '' });
    } catch (error: any) {
      toast.error(error.message || 'Gagal mengubah password');
    } finally {
      setLoadingPass(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <h1 className="text-2xl font-bold text-gray-900">Pengaturan Akun</h1>

      <div className="flex flex-col md:flex-row gap-6">
        {/* Sidebar Menu for Settings */}
        <Card className="w-full md:w-64 h-fit p-2" noPadding>
          <div className="flex flex-col">
            <button
              onClick={() => setActiveTab('profile')}
              className={`flex items-center gap-3 px-4 py-3 text-sm font-medium rounded-lg transition-colors ${
                activeTab === 'profile' 
                  ? 'bg-primary/10 text-primary' 
                  : 'text-gray-600 hover:bg-gray-50'
              }`}
            >
              <User className="h-4 w-4" />
              Edit Profil
            </button>
            <button
              onClick={() => setActiveTab('password')}
              className={`flex items-center gap-3 px-4 py-3 text-sm font-medium rounded-lg transition-colors ${
                activeTab === 'password' 
                  ? 'bg-primary/10 text-primary' 
                  : 'text-gray-600 hover:bg-gray-50'
              }`}
            >
              <Lock className="h-4 w-4" />
              Ganti Password
            </button>
          </div>
        </Card>

        {/* Content Area */}
        <div className="flex-1">
          {activeTab === 'profile' && (
            <Card className="space-y-6">
              <div>
                <h3 className="text-lg font-bold text-gray-900">Informasi Profil</h3>
                <p className="text-sm text-gray-500">Perbarui informasi identitas Anda</p>
              </div>

              <form onSubmit={handleUpdateProfile} className="space-y-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700">Email</label>
                  <Input 
                    disabled 
                    value={user?.email || ''} 
                    className="bg-gray-50 text-gray-500 cursor-not-allowed"
                  />
                  <p className="text-xs text-gray-400">Email tidak dapat diubah</p>
                </div>

                <Input
                  label="Nama Lengkap"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Nama Lengkap Anda"
                  required
                />

                <div className="pt-2">
                  <Button type="submit" isLoading={loadingProfile}>
                    <Save className="h-4 w-4 mr-2" />
                    Simpan Perubahan
                  </Button>
                </div>
              </form>
            </Card>
          )}

          {activeTab === 'password' && (
            <Card className="space-y-6">
              <div>
                <h3 className="text-lg font-bold text-gray-900">Keamanan</h3>
                <p className="text-sm text-gray-500">Perbarui password akun Anda</p>
              </div>

              <form onSubmit={handleUpdatePassword} className="space-y-4">
                <Input
                  label="Password Baru"
                  type="password"
                  value={passwords.newPassword}
                  onChange={(e) => setPasswords({...passwords, newPassword: e.target.value})}
                  placeholder="Minimal 6 karakter"
                  required
                  minLength={6}
                />

                <Input
                  label="Konfirmasi Password Baru"
                  type="password"
                  value={passwords.confirmPassword}
                  onChange={(e) => setPasswords({...passwords, confirmPassword: e.target.value})}
                  placeholder="Ulangi password baru"
                  required
                  minLength={6}
                />

                <div className="pt-2">
                  <Button type="submit" isLoading={loadingPass} variant="outline">
                    <Save className="h-4 w-4 mr-2" />
                    Update Password
                  </Button>
                </div>
              </form>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
};

export default Settings;
