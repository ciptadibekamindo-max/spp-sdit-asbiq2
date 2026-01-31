import React from 'react';
import { ClipboardList, Award, Download } from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';

const RaportPage = () => {
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
            <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                <ClipboardList className="h-8 w-8 text-primary" />
                Raport Akademik
            </h1>
            <p className="text-gray-500">Hasil Belajar Siswa Semester Ini</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="p-6 border-l-4 border-l-primary relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4 opacity-10">
                <Award className="h-24 w-24 text-primary" />
            </div>
            
            <div className="flex justify-between items-start mb-4 relative z-10">
                <div>
                    <h3 className="font-bold text-lg text-gray-900">Semester Ganjil 2023/2024</h3>
                    <p className="text-sm text-gray-500">Kelas 1A</p>
                </div>
                <div className="bg-yellow-100 p-2 rounded-full">
                    <Award className="h-6 w-6 text-yellow-600" />
                </div>
            </div>
            
            <div className="space-y-3 mb-6 relative z-10">
                <div className="flex justify-between text-sm p-2 bg-gray-50 rounded">
                    <span className="text-gray-600">Rata-rata Nilai</span>
                    <span className="font-bold text-gray-900">88.5</span>
                </div>
                <div className="flex justify-between text-sm p-2 bg-gray-50 rounded">
                    <span className="text-gray-600">Peringkat Kelas</span>
                    <span className="font-bold text-gray-900">3 dari 28</span>
                </div>
                <div className="flex justify-between text-sm p-2 bg-gray-50 rounded">
                    <span className="text-gray-600">Predikat</span>
                    <span className="font-bold text-green-600">Sangat Baik</span>
                </div>
            </div>

            <Button className="w-full relative z-10">
                <Download className="h-4 w-4 mr-2" />
                Download PDF Raport
            </Button>
        </Card>

        <Card className="p-6 opacity-75 bg-gray-50">
            <div className="flex justify-between items-start mb-4">
                <div>
                    <h3 className="font-bold text-lg text-gray-900">Semester Genap 2023/2024</h3>
                    <p className="text-sm text-gray-500">Kelas 1A</p>
                </div>
                <ClipboardList className="h-8 w-8 text-gray-400" />
            </div>
            
            <div className="flex flex-col items-center justify-center h-40 border border-dashed border-gray-300 rounded-lg p-4 text-center">
                <p className="text-sm text-gray-500 font-medium mb-2">Belum Diterbitkan</p>
                <p className="text-xs text-gray-400">Raport akan tersedia setelah periode semester berakhir dan penilaian selesai dilakukan.</p>
            </div>
        </Card>
      </div>
    </div>
  );
};

export default RaportPage;
