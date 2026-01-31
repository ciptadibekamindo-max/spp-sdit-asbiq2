import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Card } from '../components/ui/Card';
import { supabase } from '../lib/supabase';
import toast from 'react-hot-toast';

const Login = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSignUp, setIsSignUp] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<{email?: string, password?: string, confirm?: string}>({});

  const validateForm = () => {
    const errors: typeof fieldErrors = {};
    let isValid = true;

    // Email validation
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      errors.email = 'Format email tidak valid';
      isValid = false;
    }

    // Password validation
    if (password.length < 6) {
      errors.password = 'Password minimal 6 karakter';
      isValid = false;
    }

    // Confirm Password validation (only for sign up)
    if (isSignUp && password !== confirmPassword) {
      errors.confirm = 'Password tidak sama';
      isValid = false;
    }

    setFieldErrors(errors);
    return isValid;
  };

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) {
        toast.error('Mohon perbaiki kesalahan pada form');
        return;
    }

    setIsLoading(true);

    try {
      if (isSignUp) {
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: {
              full_name: 'Wali Murid Baru',
            }
          }
        });
        if (error) throw error;
        toast.success('Registrasi berhasil! Silakan login.');
        setIsSignUp(false);
      } else {
        const { data, error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (error) throw error;
        if (data.session) {
          toast.success('Login berhasil!');
          navigate('/dashboard');
        }
      }
    } catch (err: any) {
      let errorMessage = err.message || 'Terjadi kesalahan.';
      if (errorMessage.includes('rate limit')) {
        errorMessage = 'Terlalu banyak percobaan. Mohon tunggu sebentar.';
      }
      toast.error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-primary flex items-center justify-center p-4">
      <Card className="w-full max-w-md space-y-6">
        <div className="text-center space-y-2">
          <div className="flex flex-col items-center justify-center mb-6">
            <div className="w-16 h-16 bg-primary/10 rounded-xl flex items-center justify-center text-primary font-bold text-2xl mb-2">
              SS
            </div>
            <h2 className="text-2xl font-bold text-primary">siSabiq</h2>
            <p className="text-xs text-gray-500 uppercase tracking-wider">Sistem Informasi As-Saabiqun</p>
          </div>
          <h1 className="text-xl font-semibold text-gray-900">
            {isSignUp ? 'Daftar Akun' : 'Silakan Login'}
          </h1>
          <p className="text-gray-500">
            {isSignUp ? 'Buat akun wali murid baru' : 'Silakan login'}
          </p>
        </div>

        <form onSubmit={handleAuth} className="space-y-6">
          <Input 
            label="Email" 
            type="email" 
            value={email} 
            onChange={(e) => setEmail(e.target.value)} 
            error={fieldErrors.email}
            required 
          />
          <Input 
            label="Password" 
            type="password" 
            value={password} 
            onChange={(e) => setPassword(e.target.value)} 
            error={fieldErrors.password}
            required 
          />
          {isSignUp && (
            <Input 
              label="Ulangi Password" 
              type="password" 
              value={confirmPassword} 
              onChange={(e) => setConfirmPassword(e.target.value)} 
              error={fieldErrors.confirm}
              required 
            />
          )}
          <Button type="submit" className="w-full" size="lg" isLoading={isLoading}>
            {isSignUp ? 'Daftar Sekarang' : 'Masuk Aplikasi'}
          </Button>
        </form>

        <div className="text-center text-sm">
          <button 
            type="button"
            onClick={() => { setIsSignUp(!isSignUp); setFieldErrors({}); }}
            className="text-primary hover:underline"
          >
            {isSignUp ? 'Sudah punya akun? Login' : 'Belum punya akun? Daftar disini'}
          </button>
        </div>
      </Card>
    </div>
  );
};

export default Login;