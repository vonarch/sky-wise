// Auth Types
export interface User {
  id: number;
  name: string;
  email: string;
  avatar?: string;
  createdAt: string;
}

export interface AuthState {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;
}

// Transaction Types
export type TransactionType = 'expense' | 'income';

export interface Transaction {
  id: number;
  type: TransactionType;
  amount: number;
  category: string;
  description: string;
  date: string;
  userId: number;
  createdAt: string;
}

// Budget Types
export interface Budget {
  id: number;
  category: string;
  limit: number;
  spent: number;
  month: number;
  year: number;
  userId: number;
}

// Goal Types
export interface Goal {
  id: number;
  title: string;
  icon: string;
  targetAmount: number;
  savedAmount: number;
  deadline?: string;
  color: string;
  userId: number;
  createdAt: string;
}

// Habit Types
export interface Habit {
  id: number;
  title: string;
  icon: string;
  color: string;
  frequency: 'daily' | 'weekly';
  streak: number;
  completedDates: string[];
  userId: number;
  createdAt: string;
}

// Bill Types
export interface Bill {
  id: number;
  name: string;
  amount: number;
  dueDay: number;
  category: string;
  isRecurring: boolean;
  isPaid: boolean;
  nextDueDate: string;
  userId: number;
}

// Password Types
export interface PasswordEntry {
  id: number;
  title: string;
  username: string;
  password: string; // encrypted
  url?: string;
  notes?: string;
  category: string;
  userId: number;
  createdAt: string;
}

// Note Types
export interface Note {
  id: number;
  title: string;
  content: string;
  color: string;
  isPinned: boolean;
  userId: number;
  createdAt: string;
  updatedAt: string;
}

// Task Types
export interface Task {
  id: number;
  title: string;
  description?: string;
  isCompleted: boolean;
  priority: 'low' | 'medium' | 'high';
  dueDate?: string;
  userId: number;
  createdAt: string;
}

// Vault Types
export interface VaultDocument {
  id: number;
  name: string;
  type: string;
  uri: string;
  size: number;
  category: string;
  userId: number;
  createdAt: string;
}
