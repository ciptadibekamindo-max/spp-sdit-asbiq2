import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';

export interface Bill {
  id: string;
  title: string;
  amount: number;
  due_date: string;
  status: 'pending' | 'paid' | 'overdue';
  student: {
    full_name: string;
    class_name: string;
  };
}

export const useBills = () => {
  const { user } = useAuth();
  const [bills, setBills] = useState<Bill[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    fetchBills();
  }, [user]);

  const fetchBills = async () => {
    try {
      setLoading(true);
      // Join with students table to get student details
      const { data, error } = await supabase
        .from('bills')
        .select(`
          *,
          student:students(full_name, class_name)
        `)
        .order('due_date', { ascending: true });

      if (error) throw error;
      setBills(data || []);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return { bills, loading, error, refreshBills: fetchBills };
};
