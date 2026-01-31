import React, { useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { Upload as UploadIcon, X } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { supabase } from '../lib/supabase';
import { useBills } from '../hooks/useBills';
import toast from 'react-hot-toast';

const UploadPage = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const initialBillId = searchParams.get('billId') || '';
  
  const { bills } = useBills();
  const [selectedBillId, setSelectedBillId] = useState(initialBillId);
  const [file, setFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  // Filter only pending bills
  const pendingBills = bills.filter(b => b.status === 'pending');

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const selectedFile = e.target.files[0];
      
      // 1. Validate File Size (Max 2MB)
      if (selectedFile.size > 2 * 1024 * 1024) {
        toast.error('Ukuran file maksimal 2MB');
        e.target.value = '';
        return;
      }

      // 2. Validate File Type (Image only)
      if (!selectedFile.type.startsWith('image/')) {
        toast.error('Format file harus gambar (JPG/PNG)');
        e.target.value = '';
        return;
      }

      setFile(selectedFile);
    }
  };

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file || !selectedBillId) return;

    setIsUploading(true);

    try {
      const selectedBill = bills.find(b => b.id === selectedBillId);
      if (!selectedBill) throw new Error('Tagihan tidak ditemukan');

      // 1. Upload File
      const fileExt = file.name.split('.').pop();
      const fileName = `${Date.now()}_${selectedBillId}.${fileExt}`;
      const { data: uploadData, error: uploadError } = await supabase.storage
        .from('payment_proofs')
        .upload(fileName, file);

      if (uploadError) throw uploadError;

      // 2. Create Payment Record
      const { error: paymentError } = await supabase
        .from('payments')
        .insert({
          bill_id: selectedBillId,
          amount: selectedBill.amount,
          payment_method: 'transfer', // Default for now
          proof_url: uploadData.path,
          status: 'pending_verification'
        });

      if (paymentError) throw paymentError;

      toast.success('Bukti pembayaran berhasil diupload! Menunggu verifikasi admin.');
      navigate('/history');

    } catch (err: any) {
      console.error('Upload failed:', err);
      toast.error(err.message || 'Gagal mengupload bukti pembayaran');
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold text-gray-900">Upload Bukti Pembayaran</h1>

      <Card className="space-y-6">
        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-700">Pilih Tagihan</label>
          <select 
            className="w-full rounded-lg border border-gray-300 px-4 py-3 text-gray-900 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
            value={selectedBillId}
            onChange={(e) => setSelectedBillId(e.target.value)}
          >
            <option value="">-- Pilih Tagihan --</option>
            {pendingBills.map(bill => (
              <option key={bill.id} value={bill.id}>
                {bill.title} - Rp {bill.amount.toLocaleString('id-ID')}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-700">Bukti Transfer</label>
          
          {!file ? (
            <div className="border-2 border-dashed border-gray-300 rounded-xl p-8 text-center hover:bg-gray-50 transition-colors cursor-pointer relative">
              <input 
                type="file" 
                accept="image/*"
                onChange={handleFileChange}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              />
              <UploadIcon className="h-10 w-10 text-gray-400 mx-auto mb-3" />
              <p className="text-sm text-gray-600 font-medium">Klik untuk upload atau drag & drop</p>
              <p className="text-xs text-gray-400 mt-1">PNG, JPG up to 5MB</p>
            </div>
          ) : (
            <div className="border border-gray-200 rounded-xl p-4 flex items-center justify-between bg-gray-50">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 bg-primary/10 rounded-lg flex items-center justify-center text-primary">
                  <UploadIcon className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-900 truncate max-w-[200px]">{file.name}</p>
                  <p className="text-xs text-gray-500">{(file.size / 1024).toFixed(0)} KB</p>
                </div>
              </div>
              <Button variant="ghost" size="sm" onClick={() => setFile(null)}>
                <X className="h-5 w-5 text-gray-500" />
              </Button>
            </div>
          )}
        </div>

        <div className="pt-4">
          <Button 
            onClick={handleUpload} 
            className="w-full" 
            disabled={!file || !selectedBillId}
            isLoading={isUploading}
          >
            Kirim Bukti Pembayaran
          </Button>
        </div>
      </Card>
      
      <Card className="bg-blue-50 border-blue-100">
        <h3 className="font-bold text-blue-900 mb-2">Rekening Sekolah</h3>
        <div className="space-y-2 text-sm text-blue-800">
          <div className="flex justify-between">
            <span>BSI (Bank Syariah Indonesia)</span>
            <span className="font-mono font-bold">7123456789</span>
          </div>
          <div className="flex justify-between">
            <span>BRI</span>
            <span className="font-mono font-bold">012301000000500</span>
          </div>
          <p className="text-xs mt-2 text-blue-600">*Harap menyertakan berita acara: Nama Siswa - Kelas - Bulan</p>
        </div>
      </Card>
    </div>
  );
};

export default UploadPage;
