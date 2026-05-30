import React, { useEffect, useState } from 'react';
import {
  View, Text, FlatList, StyleSheet, TouchableOpacity,
  RefreshControl, Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useTransactions } from '../../context/TransactionContext';
import { Colors } from '../../constants/Colors';
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES } from '../../constants';
import { Transaction } from '../../types';
import ScreenHeader from '../../components/shared/ScreenHeader';
import EmptyState from '../../components/shared/EmptyState';

const ALL_CATS = [...EXPENSE_CATEGORIES, ...INCOME_CATEGORIES];

const getCategoryInfo = (category: string) =>
  ALL_CATS.find(c => c.value === category) || { icon: '📦', color: '#94A3B8', label: category };

function TransactionItem({ item, onDelete }: { item: Transaction; onDelete: (id: number) => void }) {
  const cat = getCategoryInfo(item.category);
  const isIncome = item.type === 'income';

  return (
    <TouchableOpacity
      style={styles.txItem}
      onLongPress={() => Alert.alert('Delete', 'Delete this transaction?', [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete', style: 'destructive', onPress: () => onDelete(item.id) },
      ])}
    >
      <View style={[styles.txIcon, { backgroundColor: cat.color + '20' }]}>
        <Text style={styles.txEmoji}>{cat.icon}</Text>
      </View>
      <View style={styles.txInfo}>
        <Text style={styles.txDesc} numberOfLines={1}>{item.description || cat.label}</Text>
        <Text style={styles.txDate}>{new Date(item.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</Text>
      </View>
      <Text style={[styles.txAmount, { color: isIncome ? Colors.dark.success : Colors.dark.danger }]}>
        {isIncome ? '+' : '-'}₱{Number(item.amount).toLocaleString('en-US', { minimumFractionDigits: 2 })}
      </Text>
    </TouchableOpacity>
  );
}

export default function ExpenseListScreen() {
  const { transactions, isLoading, fetchTransactions, deleteTransaction, summary, fetchSummary } = useTransactions();
  const router = useRouter();
  const [filter, setFilter] = useState<'all' | 'expense' | 'income'>('all');

  useEffect(() => {
    fetchTransactions();
    fetchSummary();
  }, []);

  const filtered = filter === 'all' ? transactions : transactions.filter(t => t.type === filter);

  const handleDelete = async (id: number) => {
    try { await deleteTransaction(id); fetchSummary(); }
    catch { Alert.alert('Error', 'Failed to delete'); }
  };

  const filterBtns: { label: string; value: typeof filter }[] = [
    { label: 'All', value: 'all' },
    { label: 'Expenses', value: 'expense' },
    { label: 'Income', value: 'income' },
  ];

  return (
    <View style={styles.container}>
      <ScreenHeader
        title="Transactions"
        subtitle={`${transactions.length} total`}
        rightAction={{ label: '+ Add', onPress: () => router.push('/expense/add') }}
      />

      {/* Summary Row */}
      {summary && (
        <View style={styles.summaryRow}>
          <View style={[styles.summaryCard, { borderColor: Colors.dark.success + '40' }]}>
            <Text style={styles.summaryLabel}>Income</Text>
            <Text style={[styles.summaryValue, { color: Colors.dark.success }]}>
              ₱{Number(summary.total_income || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}
            </Text>
          </View>
          <View style={[styles.summaryCard, { borderColor: Colors.dark.danger + '40' }]}>
            <Text style={styles.summaryLabel}>Expenses</Text>
            <Text style={[styles.summaryValue, { color: Colors.dark.danger }]}>
              ₱{Number(summary.total_expenses || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}
            </Text>
          </View>
          <View style={[styles.summaryCard, { borderColor: Colors.dark.primary + '40' }]}>
            <Text style={styles.summaryLabel}>Balance</Text>
            <Text style={[styles.summaryValue, { color: Colors.dark.primary }]}>
              ₱{Number(summary.balance || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}
            </Text>
          </View>
        </View>
      )}

      {/* Filter Pills */}
      <View style={styles.filters}>
        {filterBtns.map(f => (
          <TouchableOpacity
            key={f.value}
            style={[styles.filterPill, filter === f.value && styles.filterPillActive]}
            onPress={() => setFilter(f.value)}
          >
            <Text style={[styles.filterText, filter === f.value && styles.filterTextActive]}>{f.label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <FlatList
        data={filtered}
        keyExtractor={item => String(item.id)}
        renderItem={({ item }) => <TransactionItem item={item} onDelete={handleDelete} />}
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 32 }}
        ListEmptyComponent={
          <EmptyState
            icon="📭"
            title="No transactions yet"
            subtitle="Tap + Add to record your first expense or income"
          />
        }
        refreshControl={
          <RefreshControl refreshing={isLoading} onRefresh={() => { fetchTransactions(); fetchSummary(); }} />
        }
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.dark.background },
  summaryRow: { flexDirection: 'row', gap: 10, paddingHorizontal: 20, marginBottom: 14 },
  summaryCard: {
    flex: 1, backgroundColor: Colors.dark.surface, borderRadius: 12,
    padding: 12, borderWidth: 1,
  },
  summaryLabel: { fontSize: 11, color: Colors.dark.textSecondary, fontWeight: '600' },
  summaryValue: { fontSize: 15, fontWeight: '800', marginTop: 4 },
  filters: { flexDirection: 'row', gap: 8, paddingHorizontal: 20, marginBottom: 14 },
  filterPill: {
    paddingHorizontal: 16, paddingVertical: 7, borderRadius: 20,
    backgroundColor: Colors.dark.surface, borderWidth: 1, borderColor: Colors.dark.border,
  },
  filterPillActive: { backgroundColor: Colors.dark.primary, borderColor: Colors.dark.primary },
  filterText: { fontSize: 13, color: Colors.dark.textSecondary, fontWeight: '600' },
  filterTextActive: { color: '#fff' },
  txItem: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: Colors.dark.surface, borderRadius: 14, padding: 14, marginBottom: 8,
    borderWidth: 1, borderColor: Colors.dark.border,
  },
  txIcon: { width: 44, height: 44, borderRadius: 12, justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  txEmoji: { fontSize: 22 },
  txInfo: { flex: 1 },
  txDesc: { fontSize: 15, fontWeight: '600', color: Colors.dark.text },
  txDate: { fontSize: 12, color: Colors.dark.textSecondary, marginTop: 2 },
  txAmount: { fontSize: 16, fontWeight: '800' },
});
