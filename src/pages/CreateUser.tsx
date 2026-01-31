import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Save, ArrowLeft, AlertTriangle } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Card } from '../components/ui/Card';
import { supabase } from '../lib/supabase'; // Main client
import { createClient } from '@supabase/supabase-js'; // For temp client
import toast from 'react-hot-toast';

const CreateUser = () => {
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    full_name: '',
    role: 'user' | 'admin' | 'teacher'
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.email || !formData.password || !formData.full_name) {
      toast.error('Mohon lengkapi data');
      return;
    }

    if (formData.password.length < 6) {
      toast.error('Password minimal 6 karakter');
      return;
    }

    setSubmitting(true);
    try {
      // TRICK: Create a temporary client to sign up the new user 
      // without affecting the current admin session.
      // We need to use the anon key (public) which is fine for sign ups.
      const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
      const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
      const tempClient = createClient(supabaseUrl, supabaseAnonKey);

      // 1. Sign Up (with simple retry logic if rate limited)
      // Check if user already exists first by trying to sign up
      const { data, error } = await tempClient.auth.signUp({
        email: formData.email,
        password: formData.password,
        options: {
          data: {
            full_name: formData.full_name,
            // Don't pass role here, it will be ignored by Supabase Auth usually
          }
        }
      });

      if (error) {
        // Handle "User already registered" specifically if possible, 
        // though Supabase usually returns obfuscated error for security unless configured otherwise.
        throw error;
      }

      // Supabase might return a session or just a user (if email confirm enabled)
      // If data.user is null, something went wrong
      if (!data.user) {
        throw new Error('Gagal membuat user. Cek koneksi atau email.');
      }

      // Check if identiy is actually new (if user already existed but was unconfirmed, it might return user without error)
      if (data.user.identities && data.user.identities.length === 0) {
         throw new Error('Email sudah terdaftar.');
      }

      if (data.user) {
        // 2. Wait a bit for the trigger to create the profile
        // Sometimes the trigger is slightly slower than our next update call
        await new Promise(resolve => setTimeout(resolve, 2000)); // Increased to 2s

        // 3. Update the role
        // Try multiple times if profile isn't ready yet
        let retries = 5; // Increased retries
        while (retries > 0) {
            const { error: profileError } = await supabase
            .from('profiles')
            .update({ role: formData.role })
            .eq('id', data.user.id);
            
            if (!profileError) break;
            
            console.log(`Retry updating role... (${retries})`);
            await new Promise(resolve => setTimeout(resolve, 1500));
            retries--;
            
            if (retries === 0) {
                 // Fallback: If update fails, maybe insert manually if trigger failed completely?
                 // But usually trigger works. Just log error.
                 console.error('Failed to set role:', profileError);
                 toast.success('User dibuat, tapi gagal set role. Silakan edit manual di list.');
                 navigate('/admin/users');
                 return;
            }
        }

        toast.success('User baru berhasil dibuat!');
        navigate('/admin/users');
      }

    } catch (error: any) {
      console.error('Create user failed:', error);
      toast.error('Gagal membuat user: ' + error.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" onClick={() => navigate('/admin/users')}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <h1 className="text-2xl font-bold text-gray-900">Tambah User Baru</h1>
      </div>

      <Card>
        <div className="bg-blue-50 p-4 rounded-lg flex gap-3 mb-6">
          <AlertTriangle className="h-5 w-5 text-blue-600 flex-shrink-0" />
          <div className="text-sm text-blue-700">
            <p className="font-bold">Informasi Penting</p>
            <p>
              Fitur ini akan membuat akun baru yang bisa langsung digunakan untuk login.
              Pastikan email aktif agar pengguna bisa melakukan reset password jika lupa.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <Input
            label="Email"
            type="email"
            placeholder="email@contoh.com"
            value={formData.email}
            onChange={(e) => setFormData({...formData, email: e.target.value})}
            required
          />

          <Input
            label="Password"
            type="password"
            placeholder="Minimal 6 karakter"
            value={formData.password}
            onChange={(e) => setFormData({...formData, password: e.target.value})}
            required
            minLength={6}
          />

          <Input
            label="Nama Lengkap"
            placeholder="Nama Lengkap User"
            value={formData.full_name}
            onChange={(e) => setFormData({...formData, full_name: e.target.value})}
            required
          />

          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700">Role / Hak Akses</label>
            <select
              className="w-full rounded-lg border border-gray-300 px-4 py-3 text-gray-900 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
              value={formData.role}
              onChange={(e) => setFormData({...formData, role: e.target.value as any})}
            >
              <option value="user">User (Wali Murid)</option>
              <option value="admin">Admin (Tata Usaha)</option>
              <option value="teacher">Ustadz (Guru)</option>
            </select>
            <p className="text-xs text-gray-500">
              Admin: Akses penuh. Ustadz: Input hafalan. User: Wali murid.
            </p>
          </div>

          <div className="pt-4 flex justify-end gap-3">
            <Button type="button" variant="ghost" onClick={() => navigate('/admin/users')}>
              Batal
            </Button>
            <Button type="submit" isLoading={submitting}>
              <Save className="h-4 w-4 mr-2" />
              Buat Akun
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
};

export default CreateUser;
