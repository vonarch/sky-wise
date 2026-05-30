import React, { useEffect } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { useAuth } from '../../context/AuthContext';
import { useTransactions } from '../../context/TransactionContext';
import { Colors } from '../../constants/Colors';
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES } from '../../constants';

const ALL_CATS = [...EXPENSE_CATEGORIES, ...INCOME_CATEGORIES];
const getCat = (val: string) => ALL_CATS.find(c => c.value === val) || { icon: '📦', color: '#94A3B8', label: val };

const quickActions = [
  { label: 'Add Expense', icon: '💸', route: '/expense/add', color: '#EF4444' },
  { label: 'Add Income', icon: '💵', route: '/expense/add?type=income', color: '#10B981' },
  { label: 'Budget', icon: '📊', route: '/budget', color: '#6366F1' },
  { label: 'Bills', icon: '🧾', route: '/bills', color: '#F59E0B' },
  { label: 'Passwords', icon: '🔑', route: '/passwords', color: '#06B6D4' },
  { label: 'Notes', icon: '📝', route: '/notes', color: '#8B5CF6' },
  { label: 'Tasks', icon: '✅', route: '/tasks', color: '#10B981' },
  { label: 'Habits', icon: '🔥', route: '/habits', color: '#F97316' },
];

export default function HomeScreen() {
  const { user } = useAuth();
  const { transactions, summary, fetchTransactions, fetchSummary } = useTransactions();
  const router = useRouter();

  useEffect(() => {
    fetchTransactions();
    fetchSummary();
  }, []);

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 17) return 'Good afternoon';
    return 'Good evening';
  };

  const balance = Number(summary?.balance || 0);
  const income = Number(summary?.total_income || 0);
  const expenses = Number(summary?.total_expenses || 0);
  const recentTx = transactions.slice(0, 5);

  const statsCards = [
    { label: 'Balance', value: `₱${balance.toLocaleString('en-US', { minimumFractionDigits: 2 })}`, icon: '💳', color: '#6366F1' },
    { label: 'Income', value: `₱${income.toLocaleString('en-US', { minimumFractionDigits: 2 })}`, icon: '💵', color: '#10B981' },
    { label: 'Expenses', value: `₱${expenses.toLocaleString('en-US', { minimumFractionDigits: 2 })}`, icon: '📉', color: '#EF4444' },
  ];

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>{getGreeting()}, {user?.name?.split(' ')[0] ?? 'User'} 👋</Text>
          <Text style={styles.date}>{new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}</Text>
        </View>
        <View style={styles.avatarCircle}>
          <Text style={styles.avatarText}>{user?.name?.[0]?.toUpperCase() ?? 'U'}</Text>
        </View>
      </View>

      {/* Stats Row */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.statsRow} contentContainerStyle={{ paddingHorizontal: 20 }}>
        {statsCards.map((card) => (
          <View key={card.label} style={[styles.statCard, { borderColor: card.color + '40' }]}>
            <Text style={styles.statIcon}>{card.icon}</Text>
            <Text style={styles.statValue}>{card.value}</Text>
            <Text style={styles.statLabel}>{card.label}</Text>
          </View>
        ))}
      </ScrollView>

      {/* Quick Actions */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Quick Actions</Text>
        <View style={styles.actionsGrid}>
          {quickActions.map((action) => (
            <TouchableOpacity
              key={action.label}
              style={styles.actionCard}
              onPress={() => router.push(action.route as any)}
            >
              <View style={[styles.actionIcon, { backgroundColor: action.color + '20' }]}>
                <Text style={styles.actionEmoji}>{action.icon}</Text>
              </View>
              <Text style={styles.actionLabel}>{action.label}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Recent Transactions */}
      <View style={styles.section}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
          <Text style={styles.sectionTitle}>Recent Transactions</Text>
          {transactions.length > 0 && (
            <TouchableOpacity onPress={() => router.push('/expense')}>
              <Text style={{ color: Colors.dark.primary, fontWeight: '700', fontSize: 13 }}>See All →</Text>
            </TouchableOpacity>
          )}
        </View>
        {recentTx.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyIcon}>📭</Text>
            <Text style={styles.emptyText}>No transactions yet</Text>
            <Text style={styles.emptySubtext}>Add your first expense or income to get started</Text>
          </View>
        ) : (
          recentTx.map(tx => {
            const cat = getCat(tx.category);
            const isIncome = tx.type === 'income';
            return (
              <View key={tx.id} style={styles.txRow}>
                <View style={[styles.txIcon, { backgroundColor: cat.color + '20' }]}>
                  <Text style={{ fontSize: 18 }}>{cat.icon}</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.txDesc} numberOfLines={1}>{tx.description || cat.label}</Text>
                  <Text style={styles.txDate}>{new Date(tx.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</Text>
                </View>
                <Text style={[styles.txAmount, { color: isIncome ? Colors.dark.success : Colors.dark.danger }]}>
                  {isIncome ? '+' : '-'}₱{Number(tx.amount).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                </Text>
              </View>
            );
          })
        )}
      </View>

      <View style={{ height: 32 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.dark.background },
  header: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: 20, paddingTop: 60, paddingBottom: 20,
  },
  greeting: { fontSize: 22, fontWeight: '800', color: Colors.dark.text },
  date: { fontSize: 13, color: Colors.dark.textSecondary, marginTop: 2 },
  avatarCircle: {
    width: 44, height: 44, borderRadius: 22,
    backgroundColor: Colors.dark.primary,
    justifyContent: 'center', alignItems: 'center',
  },
  avatarText: { color: '#fff', fontWeight: '800', fontSize: 18 },
  statsRow: { marginVertical: 16 },
  statCard: {
    backgroundColor: Colors.dark.surface,
    borderRadius: 16, padding: 16, marginRight: 12,
    minWidth: 140, borderWidth: 1,
  },
  statIcon: { fontSize: 24, marginBottom: 8 },
  statValue: { fontSize: 20, fontWeight: '800', color: Colors.dark.text },
  statLabel: { fontSize: 12, color: Colors.dark.textSecondary, marginTop: 4 },
  section: { paddingHorizontal: 20, marginBottom: 24 },
  sectionTitle: { fontSize: 18, fontWeight: '700', color: Colors.dark.text },
  actionsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  actionCard: { width: '22%', alignItems: 'center' },
  actionIcon: {
    width: 56, height: 56, borderRadius: 16,
    justifyContent: 'center', alignItems: 'center', marginBottom: 6,
  },
  actionEmoji: { fontSize: 24 },
  actionLabel: {
    fontSize: 11, color: Colors.dark.textSecondary,
    textAlign: 'center', fontWeight: '500',
  },
  emptyState: {
    backgroundColor: Colors.dark.surface,
    borderRadius: 16, padding: 32,
    alignItems: 'center', borderWidth: 1, borderColor: Colors.dark.border,
  },
  emptyIcon: { fontSize: 40, marginBottom: 12 },
  emptyText: { fontSize: 16, fontWeight: '700', color: Colors.dark.text },
  emptySubtext: { fontSize: 13, color: Colors.dark.textSecondary, textAlign: 'center', marginTop: 6 },
  txRow: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: Colors.dark.surface, borderRadius: 14, padding: 12, marginBottom: 6,
    borderWidth: 1, borderColor: Colors.dark.border,
  },
  txIcon: { width: 40, height: 40, borderRadius: 10, justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  txDesc: { fontSize: 14, fontWeight: '600', color: Colors.dark.text },
  txDate: { fontSize: 11, color: Colors.dark.textMuted, marginTop: 2 },
  txAmount: { fontSize: 15, fontWeight: '800' },
});
