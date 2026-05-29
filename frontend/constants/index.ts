export const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL || 'http://192.168.1.1:5000/api';

export const STORAGE_KEYS = {
  AUTH_TOKEN: 'skywise_auth_token',
  USER: 'skywise_user',
  THEME: 'skywise_theme',
  BIOMETRIC_ENABLED: 'skywise_biometric',
  VAULT_PIN: 'skywise_vault_pin',
};

export const APP_NAME = 'Sky Wise';

export const EXPENSE_CATEGORIES = [
  { label: 'Food & Drinks', value: 'food', icon: '🍔', color: '#F59E0B' },
  { label: 'Transport', value: 'transport', icon: '🚗', color: '#06B6D4' },
  { label: 'Shopping', value: 'shopping', icon: '🛍️', color: '#8B5CF6' },
  { label: 'Health', value: 'health', icon: '❤️', color: '#EF4444' },
  { label: 'Entertainment', value: 'entertainment', icon: '🎬', color: '#F97316' },
  { label: 'Bills & Utilities', value: 'bills', icon: '💡', color: '#EAB308' },
  { label: 'Education', value: 'education', icon: '📚', color: '#10B981' },
  { label: 'Travel', value: 'travel', icon: '✈️', color: '#3B82F6' },
  { label: 'Savings', value: 'savings', icon: '💰', color: '#6366F1' },
  { label: 'Other', value: 'other', icon: '📦', color: '#94A3B8' },
];

export const INCOME_CATEGORIES = [
  { label: 'Salary', value: 'salary', icon: '💼', color: '#10B981' },
  { label: 'Freelance', value: 'freelance', icon: '💻', color: '#6366F1' },
  { label: 'Business', value: 'business', icon: '🏢', color: '#F59E0B' },
  { label: 'Investment', value: 'investment', icon: '📈', color: '#06B6D4' },
  { label: 'Gift', value: 'gift', icon: '🎁', color: '#EC4899' },
  { label: 'Other', value: 'other', icon: '📦', color: '#94A3B8' },
];

export const HABIT_ICONS = ['💪', '📚', '🏃', '💧', '🧘', '🥗', '😴', '✍️', '🎯', '🎨'];
export const GOAL_ICONS = ['🏠', '✈️', '🚗', '💍', '🎓', '💼', '🏋️', '🎸', '🌍', '💰'];
