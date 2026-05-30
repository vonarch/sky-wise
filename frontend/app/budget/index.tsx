import React, { useEffect, useState, useCallback } from 'react';
import {
  View, Text, FlatList, StyleSheet, TouchableOpacity,
  RefreshControl, Alert, Modal, TextInput, ScrollView,
} from 'react-native';
import { Colors } from '../../constants/Colors';
import { EXPENSE_CATEGORIES } from '../../constants';
import { api } from '../../utils/api';
import ScreenHeader from '../../components/shared/ScreenHeader';
import EmptyState from '../../components/shared/EmptyState';

interface BudgetItem {
  id: number; category: string; limit_amount: number; spent: number; month: number; year: number;
}

export default function BudgetScreen() {
  const [budgets, setBudgets] = useState<BudgetItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ category: '', limit_amount: '' });

  const now = new Date();
  const monthLabel = now.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

  const fetchBudgets = useCallback(async () => {
    setLoading(true);
    try {
      const data = await api.get(`/budgets?month=${now.getMonth() + 1}&year=${now.getFullYear()}`);
      setBudgets(data);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchBudgets(); }, []);

  const handleAdd = async () => {
    if (!form.category || !form.limit_amount) {
      Alert.alert('Validation', 'Select a category and enter a limit'); return;
    }
    try {
      await api.post('/budgets', {
        category: form.category,
        limit_amount: parseFloat(form.limit_amount),
        month: now.getMonth() + 1,
        year: now.getFullYear(),
      });
      setShowAdd(false);
      setForm({ category: '', limit_amount: '' });
      fetchBudgets();
    } catch (err: any) { Alert.alert('Error', err.message); }
  };

  const handleDelete = (id: number) => {
    Alert.alert('Delete', 'Remove this budget?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: async () => {
        await api.delete(`/budgets/${id}`);
        fetchBudgets();
      }},
    ]);
  };

  const getCat = (val: string) => EXPENSE_CATEGORIES.find(c => c.value === val) || { icon: '📦', label: val, color: '#94A3B8' };
  const totalBudget = budgets.reduce((s, b) => s + Number(b.limit_amount), 0);
  const totalSpent = budgets.reduce((s, b) => s + Number(b.spent || 0), 0);

  return (
    <View style={styles.container}>
      <ScreenHeader
        title="Budget Planner"
        subtitle={monthLabel}
        rightAction={{ label: '+ Add', onPress: () => setShowAdd(true) }}
      />

      {/* Overview Card */}
      <View style={styles.overviewCard}>
        <View style={styles.overviewRow}>
          <View>
            <Text style={styles.overviewLabel}>Total Budget</Text>
            <Text style={styles.overviewValue}>₱{totalBudget.toLocaleString('en-US', { minimumFractionDigits: 2 })}</Text>
          </View>
          <View style={{ alignItems: 'flex-end' }}>
            <Text style={styles.overviewLabel}>Spent</Text>
            <Text style={[styles.overviewValue, { color: totalSpent > totalBudget ? Colors.dark.danger : Colors.dark.success }]}>
              ₱{totalSpent.toLocaleString('en-US', { minimumFractionDigits: 2 })}
            </Text>
          </View>
        </View>
        <View style={styles.overviewBar}>
          <View style={[styles.overviewBarFill, { width: `${Math.min((totalSpent / (totalBudget || 1)) * 100, 100)}%`, backgroundColor: totalSpent > totalBudget ? Colors.dark.danger : Colors.dark.primary }]} />
        </View>
      </View>

      <FlatList
        data={budgets}
        keyExtractor={item => String(item.id)}
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 32 }}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={fetchBudgets} />}
        ListEmptyComponent={<EmptyState icon="📊" title="No budgets set" subtitle="Create category budgets to track spending" />}
        renderItem={({ item }) => {
          const cat = getCat(item.category);
          const spent = Number(item.spent || 0);
          const limit = Number(item.limit_amount);
          const pct = Math.min((spent / (limit || 1)) * 100, 100);
          const isOver = spent > limit;
          return (
            <TouchableOpacity style={styles.budgetItem} onLongPress={() => handleDelete(item.id)}>
              <View style={styles.budgetHeader}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                  <View style={[styles.catIcon, { backgroundColor: cat.color + '20' }]}>
                    <Text style={{ fontSize: 18 }}>{cat.icon}</Text>
                  </View>
                  <View>
                    <Text style={styles.catLabel}>{cat.label}</Text>
                    <Text style={styles.catSpent}>₱{spent.toFixed(2)} / ₱{limit.toFixed(2)}</Text>
                  </View>
                </View>
                <Text style={[styles.pctText, { color: isOver ? Colors.dark.danger : Colors.dark.success }]}>
                  {pct.toFixed(0)}%
                </Text>
              </View>
              <View style={styles.progressBar}>
                <View style={[styles.progressFill, { width: `${pct}%`, backgroundColor: isOver ? Colors.dark.danger : cat.color }]} />
              </View>
            </TouchableOpacity>
          );
        }}
      />

      {/* Add Budget Modal */}
      <Modal visible={showAdd} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>New Budget</Text>
            <Text style={styles.fieldLabel}>Category</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 14 }}>
              {EXPENSE_CATEGORIES.map(cat => (
                <TouchableOpacity
                  key={cat.value}
                  style={[styles.catChip, form.category === cat.value && { backgroundColor: cat.color, borderColor: cat.color }]}
                  onPress={() => setForm(f => ({ ...f, category: cat.value }))}
                >
                  <Text style={{ fontSize: 14 }}>{cat.icon}</Text>
                  <Text style={[styles.chipLabel, form.category === cat.value && { color: '#fff' }]}>{cat.label}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
            <Text style={styles.fieldLabel}>Monthly Limit (₱)</Text>
            <TextInput
              style={styles.input}
              keyboardType="decimal-pad"
              value={form.limit_amount}
              onChangeText={v => setForm(f => ({ ...f, limit_amount: v }))}
              placeholder="e.g. 5000"
              placeholderTextColor={Colors.dark.textMuted}
            />
            <View style={styles.modalActions}>
              <TouchableOpacity style={styles.cancelBtn} onPress={() => setShowAdd(false)}>
                <Text style={styles.cancelBtnText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.saveBtn} onPress={handleAdd}>
                <Text style={styles.saveBtnText}>Create Budget</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.dark.background },
  overviewCard: {
    backgroundColor: Colors.dark.surface, borderRadius: 16, padding: 16, margin: 20, marginTop: 0,
    borderWidth: 1, borderColor: Colors.dark.border,
  },
  overviewRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 },
  overviewLabel: { fontSize: 12, color: Colors.dark.textSecondary, fontWeight: '600' },
  overviewValue: { fontSize: 22, fontWeight: '800', color: Colors.dark.text, marginTop: 2 },
  overviewBar: { height: 8, backgroundColor: Colors.dark.border, borderRadius: 4, overflow: 'hidden' },
  overviewBarFill: { height: '100%', borderRadius: 4 },
  budgetItem: {
    backgroundColor: Colors.dark.surface, borderRadius: 14, padding: 14, marginBottom: 10,
    borderWidth: 1, borderColor: Colors.dark.border,
  },
  budgetHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  catIcon: { width: 40, height: 40, borderRadius: 10, justifyContent: 'center', alignItems: 'center' },
  catLabel: { fontSize: 15, fontWeight: '700', color: Colors.dark.text },
  catSpent: { fontSize: 12, color: Colors.dark.textSecondary, marginTop: 2 },
  pctText: { fontSize: 16, fontWeight: '800' },
  progressBar: { height: 6, backgroundColor: Colors.dark.border, borderRadius: 3, overflow: 'hidden' },
  progressFill: { height: '100%', borderRadius: 3 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'flex-end' },
  modalContent: { backgroundColor: Colors.dark.surface, borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24, paddingBottom: 40 },
  modalTitle: { fontSize: 20, fontWeight: '800', color: Colors.dark.text, marginBottom: 20 },
  fieldLabel: { fontSize: 12, fontWeight: '700', color: Colors.dark.textSecondary, marginBottom: 8, textTransform: 'uppercase', letterSpacing: 0.5 },
  catChip: {
    flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12, paddingVertical: 8,
    borderRadius: 10, marginRight: 8, backgroundColor: Colors.dark.background,
    borderWidth: 1, borderColor: Colors.dark.border,
  },
  chipLabel: { fontSize: 12, fontWeight: '600', color: Colors.dark.textSecondary },
  input: {
    backgroundColor: Colors.dark.background, borderRadius: 12, padding: 14,
    color: Colors.dark.text, fontSize: 16, borderWidth: 1, borderColor: Colors.dark.border, marginBottom: 20,
  },
  modalActions: { flexDirection: 'row', gap: 12 },
  cancelBtn: { flex: 1, padding: 14, borderRadius: 12, backgroundColor: Colors.dark.background, alignItems: 'center', borderWidth: 1, borderColor: Colors.dark.border },
  cancelBtnText: { color: Colors.dark.textSecondary, fontWeight: '700', fontSize: 15 },
  saveBtn: { flex: 1, padding: 14, borderRadius: 12, backgroundColor: Colors.dark.primary, alignItems: 'center' },
  saveBtnText: { color: '#fff', fontWeight: '800', fontSize: 15 },
});
