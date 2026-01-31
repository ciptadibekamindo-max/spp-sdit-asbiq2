import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Search, Trash2, UserPlus, Pencil, Upload, Download } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Input } from '../components/ui/Input';
import { supabase } from '../lib/supabase';
import toast from 'react-hot-toast';
import Papa from 'papaparse';

interface Student {
  id: string;
  full_name: string;
  class_name: string;
  nis: string;
}

const AdminStudents = () => {
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [isImporting, setIsImporting] = useState(false);

  useEffect(() => {
    fetchStudents();
  }, []);

  const fetchStudents = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('students')
        .select('*')
        .order('class_name', { ascending: true })
        .order('full_name', { ascending: true });

      if (error) throw error;
      setStudents(data || []);
    } catch (error: any) {
      console.error('Error fetching students:', error);
      toast.error('Gagal memuat data siswa');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Hapus data siswa ini? Semua tagihan terkait juga akan terhapus.')) return;

    try {
      const { error } = await supabase
        .from('students')
        .delete()
        .eq('id', id);

      if (error) throw error;
      toast.success('Data siswa berhasil dihapus');
      setStudents(students.filter(s => s.id !== id));
    } catch (error: any) {
      toast.error('Gagal menghapus siswa: ' + error.message);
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
          
          // Validate structure
          if (!rows.length || !rows[0].full_name || !rows[0].class_name) {
            throw new Error('Format CSV tidak valid. Pastikan ada kolom: full_name, class_name, nis');
          }

          const studentsToInsert = rows.map(row => ({
            full_name: row.full_name,
            class_name: row.class_name,
            nis: row.nis || null
          }));

          const { error } = await supabase
            .from('students')
            .insert(studentsToInsert);

          if (error) throw error;

          toast.success(`Berhasil mengimpor ${studentsToInsert.length} siswa`);
          fetchStudents();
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
    const csvContent = "data:text/csv;charset=utf-8," + "full_name,class_name,nis\nNama Siswa,1A,123456";
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "template_siswa.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const filteredStudents = students.filter(student => 
    student.full_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    student.class_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (student.nis && student.nis.includes(searchTerm))
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h1 className="text-2xl font-bold text-gray-900">Data Siswa</h1>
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
          <Button onClick={() => navigate('/admin/students/create')}>
            <UserPlus className="h-4 w-4 mr-2" />
            Tambah Siswa
          </Button>
        </div>
      </div>

      <Card>
        <div className="mb-6 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
          <input 
            className="pl-9 pr-4 py-2 border border-gray-300 rounded-lg text-sm w-full md:w-1/2 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
            placeholder="Cari nama, kelas, atau NIS..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        {loading ? (
          <div className="text-center py-8 text-gray-500">Memuat data...</div>
        ) : filteredStudents.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            {searchTerm ? 'Tidak ada siswa yang cocok' : 'Belum ada data siswa'}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-gray-50 text-gray-600 font-medium border-b border-gray-200">
                <tr>
                  <th className="px-6 py-4">NIS</th>
                  <th className="px-6 py-4">Nama Lengkap</th>
                  <th className="px-6 py-4">Kelas</th>
                  <th className="px-6 py-4 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredStudents.map((student) => (
                  <tr key={student.id} className="hover:bg-gray-50/50">
                    <td className="px-6 py-4 font-mono text-gray-500">{student.nis || '-'}</td>
                    <td className="px-6 py-4 font-medium text-gray-900">{student.full_name}</td>
                    <td className="px-6 py-4">{student.class_name}</td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex justify-end gap-2">
                        <Button 
                          variant="ghost" 
                          size="sm"
                          onClick={() => navigate(`/admin/students/edit/${student.id}`)}
                          title="Edit Siswa"
                        >
                          <Pencil className="h-4 w-4 text-blue-600" />
                        </Button>
                        <Button 
                          variant="ghost" 
                          size="sm"
                          className="text-red-600 hover:text-red-700 hover:bg-red-50"
                          onClick={() => handleDelete(student.id)}
                          title="Hapus Siswa"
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

export default AdminStudents;
