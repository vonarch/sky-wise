import React, { useEffect, useState, useCallback } from 'react';
import {
  View, Text, FlatList, StyleSheet, TouchableOpacity,
  RefreshControl, Alert, Modal, TextInput,
} from 'react-native';
import { Colors } from '../../constants/Colors';
import { api } from '../../utils/api';
import ScreenHeader from '../../components/shared/ScreenHeader';
import EmptyState from '../../components/shared/EmptyState';

interface BillItem {
  id: number; name: string; amount: number; due_day: number;
  category: string; is_recurring: boolean; is_paid: boolean; next_due_date: string;
}

export default function BillsScreen() {
  const [bills, setBills] = useState<BillItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ name: '', amount: '', due_day: '', category: 'General' });

  const fetchBills = useCallback(async () => {
    setLoading(true);
    try { setBills(await api.get('/bills')); } catch (err) { console.error(err); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchBills(); }, []);

  const handleCreate = async () => {
    if (!form.name || !form.amount || !form.due_day) {
      Alert.alert('Validation', 'Fill in all required fields'); return;
    }
    try {
      await api.post('/bills', {
        name: form.name, amount: parseFloat(form.amount),
        due_day: parseInt(form.due_day), category: form.category,
      });
      setShowAdd(false);
      setForm({ name: '', amount: '', due_day: '', category: 'General' });
      fetchBills();
    } catch (err: any) { Alert.alert('Error', err.message); }
  };

  const handlePaid = async (id: number) => {
    try { await api.post(`/bills/${id}/paid`, {}); fetchBills(); }
    catch (err: any) { Alert.alert('Error', err.message); }
  };

  const handleDelete = (id: number) => {
    Alert.alert('Delete', 'Remove this bill?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: async () => { await api.delete(`/bills/${id}`); fetchBills(); }},
    ]);
  };

  const totalMonthly = bills.reduce((s, b) => s + Number(b.amount), 0);
  const unpaid = bills.filter(b => !b.is_paid);

  const getDaysUntil = (dateStr: string) => {
    const diff = Math.ceil((new Date(dateStr).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
    if (diff < 0) return 'Overdue';
    if (diff === 0) return 'Due today';
    if (diff === 1) return 'Due tomorrow';
    return `In ${diff} days`;
  };

  return (
    <View style={styles.container}>
      <ScreenHeader
        title="Bills & Subs"
        subtitle={`${unpaid.length} pending`}
        rightAction={{ label: '+ Add', onPress: () => setShowAdd(true) }}
      />

      {/* Summary */}
      <View style={styles.summaryRow}>
        <View style={[styles.summaryCard, { borderColor: Colors.dark.warning + '40' }]}>
          <Text style={styles.sumLabel}>Monthly Total</Text>
          <Text style={styles.sumValue}>₱{totalMonthly.toLocaleString('en-US', { minimumFractionDigits: 2 })}</Text>
        </View>
        <View style={[styles.summaryCard, { borderColor: Colors.dark.danger + '40' }]}>
          <Text style={styles.sumLabel}>Unpaid</Text>
          <Text style={[styles.sumValue, { color: Colors.dark.danger }]}>{unpaid.length}</Text>
        </View>
      </View>

      <FlatList
        data={bills}
        keyExtractor={item => String(item.id)}
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 32 }}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={fetchBills} />}
        ListEmptyComponent={<EmptyState icon="🧾" title="No bills tracked" subtitle="Add your recurring bills and subscriptions" />}
        renderItem={({ item }) => {
          const daysInfo = getDaysUntil(item.next_due_date);
          const isUrgent = daysInfo === 'Overdue' || daysInfo === 'Due today' || daysInfo === 'Due tomorrow';
          return (
            <TouchableOpacity style={styles.billCard} onLongPress={() => handleDelete(item.id)}>
              <View style={styles.billTop}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.billName}>{item.name}</Text>
                  <Text style={styles.billCat}>{item.category} • Day {item.due_day}</Text>
                </View>
                <View style={{ alignItems: 'flex-end' }}>
                  <Text style={styles.billAmount}>₱{Number(item.amount).toLocaleString('en-US', { minimumFractionDigits: 2 })}</Text>
                  <Text style={[styles.dueLabel, isUrgent && { color: Colors.dark.danger }]}>{daysInfo}</Text>
                </View>
              </View>
              <View style={styles.billBottom}>
                {item.is_recurring && (
                  <View style={styles.recurBadge}>
                    <Text style={styles.recurText}>🔁 Recurring</Text>
                  </View>
                )}
                {!item.is_paid ? (
                  <TouchableOpacity style={styles.paidBtn} onPress={() => handlePaid(item.id)}>
                    <Text style={styles.paidBtnText}>Mark Paid ✓</Text>
                  </TouchableOpacity>
                ) : (
                  <View style={styles.paidBadge}>
                    <Text style={styles.paidBadgeText}>✅ Paid</Text>
                  </View>
                )}
              </View>
            </TouchableOpacity>
          );
        }}
      />

      <Modal visible={showAdd} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Add Bill / Subscription</Text>
            <Text style={styles.fieldLabel}>Name</Text>
            <TextInput style={styles.input} value={form.name} onChangeText={v => setForm(f => ({ ...f, name: v }))} placeholder="e.g. Netflix" placeholderTextColor={Colors.dark.textMuted} />
            <Text style={styles.fieldLabel}>Amount (₱)</Text>
            <TextInput style={styles.input} keyboardType="decimal-pad" value={form.amount} onChangeText={v => setForm(f => ({ ...f, amount: v }))} placeholder="e.g. 549" placeholderTextColor={Colors.dark.textMuted} />
            <Text style={styles.fieldLabel}>Due Day (1-31)</Text>
            <TextInput style={styles.input} keyboardType="number-pad" value={form.due_day} onChangeText={v => setForm(f => ({ ...f, due_day: v }))} placeholder="e.g. 15" placeholderTextColor={Colors.dark.textMuted} />
            <Text style={styles.fieldLabel}>Category</Text>
            <TextInput style={styles.input} value={form.category} onChangeText={v => setForm(f => ({ ...f, category: v }))} placeholder="e.g. Streaming" placeholderTextColor={Colors.dark.textMuted} />
            <View style={styles.modalActions}>
              <TouchableOpacity style={styles.cancelBtn} onPress={() => setShowAdd(false)}>
                <Text style={styles.cancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.saveBtn} onPress={handleCreate}>
                <Text style={styles.saveText}>Add Bill</Text>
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
  summaryRow: { flexDirection: 'row', gap: 10, paddingHorizontal: 20, marginBottom: 14 },
  summaryCard: { flex: 1, backgroundColor: Colors.dark.surface, borderRadius: 12, padding: 14, borderWidth: 1 },
  sumLabel: { fontSize: 12, color: Colors.dark.textSecondary, fontWeight: '600' },
  sumValue: { fontSize: 20, fontWeight: '800', color: Colors.dark.text, marginTop: 4 },
  billCard: {
    backgroundColor: Colors.dark.surface, borderRadius: 14, padding: 14, marginBottom: 10,
    borderWidth: 1, borderColor: Colors.dark.border,
  },
  billTop: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10 },
  billName: { fontSize: 16, fontWeight: '700', color: Colors.dark.text },
  billCat: { fontSize: 12, color: Colors.dark.textMuted, marginTop: 2 },
  billAmount: { fontSize: 17, fontWeight: '800', color: Colors.dark.text },
  dueLabel: { fontSize: 12, color: Colors.dark.textMuted, marginTop: 2 },
  billBottom: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  recurBadge: { backgroundColor: Colors.dark.background, borderRadius: 8, paddingHorizontal: 10, paddingVertical: 4 },
  recurText: { fontSize: 11, color: Colors.dark.textMuted, fontWeight: '600' },
  paidBtn: { backgroundColor: Colors.dark.success, borderRadius: 8, paddingHorizontal: 14, paddingVertical: 6 },
  paidBtnText: { color: '#fff', fontWeight: '700', fontSize: 13 },
  paidBadge: { backgroundColor: Colors.dark.success + '20', borderRadius: 8, paddingHorizontal: 14, paddingVertical: 6 },
  paidBadgeText: { color: Colors.dark.success, fontWeight: '700', fontSize: 13 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'flex-end' },
  modalContent: { backgroundColor: Colors.dark.surface, borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24, paddingBottom: 40 },
  modalTitle: { fontSize: 20, fontWeight: '800', color: Colors.dark.text, marginBottom: 20 },
  fieldLabel: { fontSize: 12, fontWeight: '700', color: Colors.dark.textSecondary, marginBottom: 8, textTransform: 'uppercase', letterSpacing: 0.5 },
  input: { backgroundColor: Colors.dark.background, borderRadius: 12, padding: 14, color: Colors.dark.text, fontSize: 16, borderWidth: 1, borderColor: Colors.dark.border, marginBottom: 14 },
  modalActions: { flexDirection: 'row', gap: 12 },
  cancelBtn: { flex: 1, padding: 14, borderRadius: 12, backgroundColor: Colors.dark.background, alignItems: 'center', borderWidth: 1, borderColor: Colors.dark.border },
  cancelText: { color: Colors.dark.textSecondary, fontWeight: '700', fontSize: 15 },
  saveBtn: { flex: 1, padding: 14, borderRadius: 12, backgroundColor: Colors.dark.primary, alignItems: 'center' },
  saveText: { color: '#fff', fontWeight: '800', fontSize: 15 },
});
