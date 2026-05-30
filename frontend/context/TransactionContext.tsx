import React, { createContext, useContext, useState, useCallback } from 'react';
import { api } from '../utils/api';
import { Transaction } from '../types';

interface TransactionContextType {
  transactions: Transaction[];
  summary: any;
  isLoading: boolean;
  fetchTransactions: (params?: { type?: string; month?: number; year?: number }) => Promise<void>;
  fetchSummary: (month?: number, year?: number) => Promise<void>;
  addTransaction: (data: Partial<Transaction>) => Promise<Transaction>;
  updateTransaction: (id: number, data: Partial<Transaction>) => Promise<Transaction>;
  deleteTransaction: (id: number) => Promise<void>;
}

const TransactionContext = createContext<TransactionContextType | undefined>(undefined);

export const TransactionProvider = ({ children }: { children: React.ReactNode }) => {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [summary, setSummary] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);

  const fetchTransactions = useCallback(async (params?: any) => {
    setIsLoading(true);
    try {
      const query = params
        ? '?' + Object.entries(params).map(([k, v]) => `${k}=${v}`).join('&')
        : '';
      const data = await api.get(`/transactions${query}`);
      setTransactions(data);
    } catch (err) { console.error(err); }
    finally { setIsLoading(false); }
  }, []);

  const fetchSummary = useCallback(async (month?: number, year?: number) => {
    try {
      const now = new Date();
      const m = month || now.getMonth() + 1;
      const y = year || now.getFullYear();
      const data = await api.get(`/transactions/summary?month=${m}&year=${y}`);
      setSummary(data);
    } catch (err) { console.error(err); }
  }, []);

  const addTransaction = async (data: Partial<Transaction>) => {
    const result = await api.post('/transactions', data as object);
    setTransactions(prev => [result, ...prev]);
    return result;
  };

  const updateTransaction = async (id: number, data: Partial<Transaction>) => {
    const result = await api.put(`/transactions/${id}`, data as object);
    setTransactions(prev => prev.map(t => t.id === id ? result : t));
    return result;
  };

  const deleteTransaction = async (id: number) => {
    await api.delete(`/transactions/${id}`);
    setTransactions(prev => prev.filter(t => t.id !== id));
  };

  return (
    <TransactionContext.Provider value={{
      transactions, summary, isLoading,
      fetchTransactions, fetchSummary,
      addTransaction, updateTransaction, deleteTransaction,
    }}>
      {children}
    </TransactionContext.Provider>
  );
};

export const useTransactions = () => {
  const ctx = useContext(TransactionContext);
  if (!ctx) throw new Error('useTransactions must be used within TransactionProvider');
  return ctx;
};
