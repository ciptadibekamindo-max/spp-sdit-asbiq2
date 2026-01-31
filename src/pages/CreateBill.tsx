import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Save, ArrowLeft, Upload, Download } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Card } from '../components/ui/Card';
import { supabase } from '../lib/supabase';
import toast from 'react-hot-toast';
import Papa from 'papaparse';

interface Student {
  id: string;
  full_name: string;
  class_name: string;
  nis: string;
}

const CreateBill = () => {
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [isImporting, setIsImporting] = useState(false);
  
  const [formData, setFormData] = useState({
    studentId: '',
    title: '',
    type: 'SPP',
    amount: '',
    dueDate: ''
  });

  const [fieldErrors, setFieldErrors] = useState<{amount?: string; dueDate?: string}>({});

  useEffect(() => {
    fetchStudents();
  }, []);

  const fetchStudents = async () => {
    try {
      const { data, error } = await supabase
        .from('students')
        .select('id, full_name, class_name, nis')
        .order('class_name', { ascending: true });
      
      if (error) throw error;
      setStudents(data || []);
    } catch (error) {
      console.error('Error fetching students:', error);
      toast.error('Gagal memuat data siswa');
    } finally {
      setLoading(false);
    }
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsImporting(true);
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: async (results) => {
        try {
          const rows = results.data as any[];
          
          if (!rows.length || !rows[0].nis || !rows[0].amount || !rows[0].due_date) {
            throw new Error('Format CSV salah. Kolom wajib: nis, title, type, amount, due_date');
          }

          let successCount = 0;
          let failCount = 0;

          // Process each row
          for (const row of rows) {
              // Find student by NIS
              const student = students.find(s => s.nis === row.nis);
              
              if (student) {
                  const amount = parseInt(row.amount);
                  const dueDate = row.due_date; // Expect YYYY-MM-DD
                  
                  if (amount > 0 && dueDate) {
                      const { error } = await supabase.from('bills').insert({
                          student_id: student.id,
                          title: row.title || 'Tagihan Baru',
                          type: row.type || 'SPP',
                          amount: amount,
                          status: 'pending',
                          due_date: dueDate,
                          month: new Date(dueDate).getMonth() + 1,
                          year: new Date(dueDate).getFullYear()
                      });

                      if (!error) successCount++;
                      else failCount++;
                  } else {
                      failCount++;
                  }
              } else {
                  failCount++; // Student not found
              }
          }

          toast.success(`Import selesai. Sukses: ${successCount}, Gagal: ${failCount}`);
          if (successCount > 0) {
              // Optional: navigate back or stay to add more
              // navigate('/admin/bills'); 
          }
        } catch (error: any) {
          console.error('Import failed:', error);
          toast.error(error.message || 'Gagal mengimpor data');
        } finally {
          setIsImporting(false);
          if (fileInputRef.current) fileInputRef.current.value = '';
        }
      },
      error: (error) => {
        toast.error('Gagal membaca file CSV: ' + error.message);
        setIsImporting(false);
      }
    });
  };

  const downloadTemplate = () => {
    const csvContent = "data:text/csv;charset=utf-8," + "nis,title,type,amount,due_date\n123456,SPP Maret,SPP,150000,2024-03-10";
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "template_tagihan.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.studentId || !formData.title || !formData.amount || !formData.dueDate) return;

    // Validation
    const errors: typeof fieldErrors = {};
    let isValid = true;

    if (parseInt(formData.amount) <= 0) {
        errors.amount = 'Nominal harus lebih dari 0';
        isValid = false;
    }

    const today = new Date();
    today.setHours(0,0,0,0);
    const selectedDate = new Date(formData.dueDate);
    if (selectedDate < today) {
        errors.dueDate = 'Tanggal jatuh tempo tidak boleh di masa lalu';
        isValid = false;
    }

    setFieldErrors(errors);
    if (!isValid) {
        toast.error('Mohon perbaiki kesalahan pada form');
        return;
    }

    setSubmitting(true);
    try {
      const { error } = await supabase
        .from('bills')
        .insert({
          student_id: formData.studentId,
          title: formData.title,
          type: formData.type,
          amount: parseInt(formData.amount),
          status: 'pending',
          due_date: formData.dueDate,
          // Extract month/year from due date roughly
          month: new Date(formData.dueDate).getMonth() + 1,
          year: new Date(formData.dueDate).getFullYear()
        });

      if (error) throw error;
      
      toast.success('Tagihan berhasil dibuat!');
      navigate('/admin');
    } catch (error: any) {
      toast.error('Gagal membuat tagihan: ' + error.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div className="p-8 text-center">Memuat data siswa...</div>;

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="flex items-center gap-4">
            <Button variant="ghost" onClick={() => navigate('/admin')}>
            <ArrowLeft className="h-5 w-5" />
            </Button>
            <h1 className="text-2xl font-bold text-gray-900">Buat Tagihan Baru</h1>
        </div>
        <div className="flex gap-2">
            <Button variant="outline" onClick={downloadTemplate} title="Download Template CSV">
                <Download className="h-4 w-4 mr-2" />
                Template
            </Button>
            <div className="relative">
                <input
                type="file"
                accept=".csv"
                ref={fileInputRef}
                onChange={handleImport}
                className="hidden"
                />
                <Button 
                variant="secondary" 
                onClick={() => fileInputRef.current?.click()}
                isLoading={isImporting}
                >
                <Upload className="h-4 w-4 mr-2" />
                Import CSV
                </Button>
            </div>
        </div>
      </div>

      <Card>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700">Pilih Siswa</label>
            <select
              className="w-full rounded-lg border border-gray-300 px-4 py-3 text-gray-900 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
              value={formData.studentId}
              onChange={(e) => setFormData({...formData, studentId: e.target.value})}
              required
            >
              <option value="">-- Pilih Siswa --</option>
              {students.map(s => (
                <option key={s.id} value={s.id}>
                  {s.full_name} ({s.class_name})
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Input
              label="Judul Tagihan"
              placeholder="Contoh: SPP Maret 2024"
              value={formData.title}
              onChange={(e) => setFormData({...formData, title: e.target.value})}
              required
            />
            
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700">Tipe Tagihan</label>
              <select
                className="w-full rounded-lg border border-gray-300 px-4 py-3 text-gray-900 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                value={formData.type}
                onChange={(e) => setFormData({...formData, type: e.target.value})}
              >
                <option value="SPP">SPP Bulanan</option>
                <option value="Gedung">Uang Gedung</option>
                <option value="Buku">Uang Buku</option>
                <option value="Seragam">Uang Seragam</option>
                <option value="Lainnya">Lainnya</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Input
              label="Nominal (Rp)"
              type="number"
              placeholder="150000"
              value={formData.amount}
              onChange={(e) => setFormData({...formData, amount: e.target.value})}
              required
              min={0}
              error={fieldErrors.amount}
            />
            
            <Input
              label="Jatuh Tempo"
              type="date"
              value={formData.dueDate}
              onChange={(e) => setFormData({...formData, dueDate: e.target.value})}
              required
              error={fieldErrors.dueDate}
            />
          </div>

          <div className="pt-4 flex justify-end gap-3">
            <Button type="button" variant="ghost" onClick={() => navigate('/admin')}>
              Batal
            </Button>
            <Button type="submit" isLoading={submitting}>
              <Save className="h-4 w-4 mr-2" />
              Simpan Tagihan
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
};

export default CreateBill;
