import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Calendar } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { useBills } from '../hooks/useBills';

const Bills = () => {
  const navigate = useNavigate();
  const { bills, loading, error } = useBills();

  if (loading) return <div className="p-8 text-center">Memuat tagihan...</div>;
  if (error) return <div className="p-8 text-center text-red-500">Error: {error}</div>;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Daftar Tagihan</h1>

      <div className="space-y-4">
        {bills.length === 0 ? (
          <Card className="p-8 text-center text-gray-500">
            Tidak ada tagihan saat ini.
          </Card>
        ) : (
          bills.map((bill) => (
            <Card key={bill.id} className="p-4" noPadding>
              <div className="flex flex-col sm:flex-row justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <h3 className="font-bold text-gray-900">{bill.title}</h3>
                    {bill.status === 'paid' ? (
                      <Badge variant="success">Lunas</Badge>
                    ) : bill.status === 'overdue' ? (
                      <Badge variant="error">Terlambat</Badge>
                    ) : (
                      <Badge variant="warning">Belum Bayar</Badge>
                    )}
                  </div>
                  <div className="flex items-center text-sm text-gray-500 gap-4">
                    <span className="flex items-center gap-1">
                      <Calendar className="h-4 w-4" />
                      Jatuh Tempo: {new Date(bill.due_date).toLocaleDateString('id-ID')}
                    </span>
                    <span className="font-semibold text-gray-900">
                      Rp {bill.amount.toLocaleString('id-ID')}
                    </span>
                  </div>
                  <div className="text-xs text-gray-400">
                    Siswa: {bill.student?.full_name} ({bill.student?.class_name})
                  </div>
                </div>

                {bill.status === 'pending' && (
                  <Button onClick={() => navigate(`/upload?billId=${bill.id}`)}>
                    Bayar Sekarang
                  </Button>
                )}
              </div>
            </Card>
          ))
        )}
      </div>
    </div>
  );
};

export default Bills;
