import React from 'react';
import { GraduationCap, Book, Calendar, Clock } from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';

const KbmPage = () => {
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
            <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                <GraduationCap className="h-8 w-8 text-primary" />
                Kegiatan Belajar Mengajar (KBM)
            </h1>
            <p className="text-gray-500">Jadwal Pelajaran dan Agenda Akademik</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Jadwal Pelajaran */}
        <Card className="p-6">
            <div className="flex items-center gap-3 mb-4 border-b border-gray-100 pb-4">
                <Calendar className="h-6 w-6 text-primary" />
                <h3 className="text-lg font-bold text-gray-900">Jadwal Pelajaran Hari Ini</h3>
            </div>
            <div className="space-y-4">
                {[
                    { time: '07:00 - 08:00', subject: 'Tahfidz Al-Qur\'an', teacher: 'Ustadz Ahmad' },
                    { time: '08:00 - 09:30', subject: 'Matematika', teacher: 'Ibu Siti' },
                    { time: '09:30 - 10:00', subject: 'Istirahat (Dhuha & Snack)', teacher: '-' },
                    { time: '10:00 - 11:30', subject: 'Bahasa Indonesia', teacher: 'Bapak Budi' },
                    { time: '11:30 - 13:00', subject: 'ISHOMA (Dzuhur)', teacher: '-' },
                    { time: '13:00 - 14:30', subject: 'IPA (Sains)', teacher: 'Ibu Ratna' },
                ].map((item, idx) => (
                    <div key={idx} className="flex items-start gap-4 p-3 bg-gray-50 rounded-lg hover:bg-blue-50 transition-colors">
                        <div className="min-w-[100px] text-sm font-medium text-blue-600 flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            {item.time}
                        </div>
                        <div>
                            <p className="font-bold text-gray-800">{item.subject}</p>
                            <p className="text-xs text-gray-500">{item.teacher}</p>
                        </div>
                    </div>
                ))}
            </div>
        </Card>

        {/* Kalender Akademik */}
        <Card className="p-6">
            <div className="flex items-center gap-3 mb-4 border-b border-gray-100 pb-4">
                <Book className="h-6 w-6 text-green-600" />
                <h3 className="text-lg font-bold text-gray-900">Agenda Akademik Terdekat</h3>
            </div>
            <div className="space-y-4">
                {[
                    { date: '20 Mar', title: 'Ujian Tengah Semester (UTS)', type: 'Ujian' },
                    { date: '01 Apr', title: 'Pesantren Kilat Ramadhan', type: 'Kegiatan' },
                    { date: '15 Apr', title: 'Libur Hari Raya Idul Fitri', type: 'Libur' },
                    { date: '02 Mei', title: 'Halal Bihalal Sekolah', type: 'Kegiatan' },
                ].map((item, idx) => (
                    <div key={idx} className="flex items-center justify-between p-3 border border-gray-100 rounded-lg">
                        <div className="flex items-center gap-4">
                            <div className="bg-primary/10 text-primary font-bold px-3 py-2 rounded-lg text-center min-w-[60px]">
                                <span className="text-sm block uppercase">{item.date.split(' ')[1]}</span>
                                <span className="text-xl block leading-none">{item.date.split(' ')[0]}</span>
                            </div>
                            <div>
                                <p className="font-bold text-gray-800">{item.title}</p>
                                <Badge variant={item.type === 'Libur' ? 'error' : item.type === 'Ujian' ? 'warning' : 'success'}>
                                    {item.type}
                                </Badge>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </Card>
      </div>
    </div>
  );
};

export default KbmPage;
