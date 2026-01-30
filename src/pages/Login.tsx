import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Card } from '../components/ui/Card';
import { supabase } from '../lib/supabase';

const Login = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSignUp, setIsSignUp] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    setMessage('');

    try {
      if (isSignUp) {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: {
              full_name: 'Wali Murid Baru', // Default name
            }
          }
        });
        if (error) throw error;
        setMessage('Registrasi berhasil! Silakan cek email Anda atau langsung login jika konfirmasi email dimatikan.');
        setIsSignUp(false);
      } else {
        const { data, error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (error) throw error;
        if (data.session) {
          navigate('/dashboard');
        }
      }
    } catch (err: any) {
      let errorMessage = err.message || 'Terjadi kesalahan. Silakan coba lagi.';
      if (errorMessage.includes('rate limit')) {
        errorMessage = 'Terlalu banyak percobaan daftar. Mohon tunggu beberapa saat atau hubungi admin.';
      }
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-primary flex items-center justify-center p-4">
      <Card className="w-full max-w-md space-y-6">
        <div className="text-center space-y-2">
          <div className="w-16 h-16 bg-primary/10 rounded-xl flex items-center justify-center mx-auto text-primary font-bold text-2xl">
            AS
          </div>
          <h1 className="text-2xl font-bold text-gray-900">
            {isSignUp ? 'Daftar Akun' : 'Selamat Datang'}
          </h1>
          <p className="text-gray-500">
            {isSignUp ? 'Buat akun wali murid baru' : 'Silakan login menggunakan Akun Wali Murid'}
          </p>
        </div>

        {error && (
          <div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm">
            {error}
          </div>
        )}

        {message && (
          <div className="bg-green-50 text-green-600 p-3 rounded-lg text-sm">
            {message}
          </div>
        )}

        <form onSubmit={handleAuth} className="space-y-6">
          <Input 
            label="Email" 
            type="email"
            placeholder="nama@email.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          
          <Input 
            label="Password" 
            type="password"
            placeholder="********"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            minLength={6}
          />
          
          <Button type="submit" className="w-full" size="lg" isLoading={isLoading}>
            {isSignUp ? 'Daftar Sekarang' : 'Masuk Aplikasi'}
          </Button>
        </form>

        <div className="text-center text-sm text-gray-500">
          <button 
            type="button"
            onClick={() => {
              setIsSignUp(!isSignUp);
              setError('');
              setMessage('');
            }}
            className="text-primary hover:underline font-medium"
          >
            {isSignUp ? 'Sudah punya akun? Login' : 'Belum punya akun? Daftar disini'}
          </button>
        </div>

        <div className="text-center text-xs text-gray-400 mt-4">
          <p>SDIT As-Saabiqun &copy; 2024</p>
        </div>
      </Card>
    </div>
  );
};

export default Login;
