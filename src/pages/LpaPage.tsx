import React from 'react';
import { FileText, Download, Calendar } from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';

const LpaPage = () => {
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
            <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                <FileText className="h-8 w-8 text-primary" />
                Laporan Perkembangan Anak (LPA)
            </h1>
            <p className="text-gray-500">Laporan Mingguan/Bulanan Aktivitas Siswa</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6">
        <Card className="p-6">
            <div className="flex items-center gap-3 mb-4 border-b border-gray-100 pb-4">
                <Calendar className="h-6 w-6 text-blue-500" />
                <h3 className="text-lg font-bold text-gray-900">LPA Bulan Maret 2024</h3>
            </div>
            
            <div className="space-y-4">
                <div className="bg-blue-50 p-4 rounded-lg border border-blue-100">
                    <h4 className="font-bold text-blue-800 mb-2">Ringkasan Aktivitas</h4>
                    <p className="text-sm text-blue-700 leading-relaxed">
                        Ananda menunjukkan perkembangan yang sangat positif dalam hafalan Al-Qur'an. 
                        Interaksi sosial dengan teman sebaya sangat baik. 
                        Perlu ditingkatkan ketelitian dalam mengerjakan soal matematika.
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="p-3 border rounded-lg">
                        <p className="text-xs text-gray-500">Ibadah Harian</p>
                        <p className="font-bold text-green-600">Sangat Baik</p>
                    </div>
                    <div className="p-3 border rounded-lg">
                        <p className="text-xs text-gray-500">Kemandirian</p>
                        <p className="font-bold text-blue-600">Baik</p>
                    </div>
                    <div className="p-3 border rounded-lg">
                        <p className="text-xs text-gray-500">Kedisiplinan</p>
                        <p className="font-bold text-blue-600">Baik</p>
                    </div>
                </div>

                <div className="pt-2 flex justify-end">
                    <Button variant="outline" size="sm">
                        <Download className="h-4 w-4 mr-2" />
                        Download Detail PDF
                    </Button>
                </div>
            </div>
        </Card>

        <Card className="p-8 text-center bg-gray-50 border-dashed">
            <div className="mx-auto w-12 h-12 bg-gray-200 rounded-full flex items-center justify-center mb-3">
                <FileText className="h-6 w-6 text-gray-400" />
            </div>
            <h3 className="text-md font-bold text-gray-600 mb-1">Arsip LPA Sebelumnya</h3>
            <p className="text-sm text-gray-500 mb-4">
                Lihat laporan perkembangan bulan-bulan sebelumnya
            </p>
            <Button variant="ghost">Lihat Arsip</Button>
        </Card>
      </div>
    </div>
  );
};

export default LpaPage;
