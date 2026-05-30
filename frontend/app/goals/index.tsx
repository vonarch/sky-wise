import React, { useEffect, useState, useCallback } from 'react';
import {
  View, Text, FlatList, StyleSheet, TouchableOpacity,
  RefreshControl, Alert, Modal, TextInput, ScrollView,
} from 'react-native';
import { Colors } from '../../constants/Colors';
import { GOAL_ICONS } from '../../constants';
import { api } from '../../utils/api';
import ScreenHeader from '../../components/shared/ScreenHeader';
import EmptyState from '../../components/shared/EmptyState';

const COLORS = ['#6366F1', '#10B981', '#F59E0B', '#EF4444', '#06B6D4', '#8B5CF6', '#EC4899', '#F97316'];

interface GoalItem {
  id: number; title: string; icon: string; target_amount: number; saved_amount: number;
  deadline: string | null; color: string;
}

export default function GoalsScreen() {
  const [goals, setGoals] = useState<GoalItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [showAdd, setShowAdd] = useState(false);
  const [showSave, setShowSave] = useState<GoalItem | null>(null);
  const [saveAmount, setSaveAmount] = useState('');
  const [form, setForm] = useState({ title: '', icon: '🎯', target_amount: '', deadline: '', color: '#6366F1' });

  const fetchGoals = useCallback(async () => {
    setLoading(true);
    try { setGoals(await api.get('/goals')); } catch (err) { console.error(err); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchGoals(); }, []);

  const handleCreate = async () => {
    if (!form.title || !form.target_amount) { Alert.alert('Validation', 'Title and target amount required'); return; }
    try {
      await api.post('/goals', { ...form, target_amount: parseFloat(form.target_amount) });
      setShowAdd(false);
      setForm({ title: '', icon: '🎯', target_amount: '', deadline: '', color: '#6366F1' });
      fetchGoals();
    } catch (err: any) { Alert.alert('Error', err.message); }
  };

  const handleAddSavings = async () => {
    if (!showSave || !saveAmount) return;
    try {
      await api.post(`/goals/${showSave.id}/savings`, { amount: parseFloat(saveAmount) });
      setShowSave(null);
      setSaveAmount('');
      fetchGoals();
    } catch (err: any) { Alert.alert('Error', err.message); }
  };

  const handleDelete = (id: number) => {
    Alert.alert('Delete', 'Remove this goal?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: async () => { await api.delete(`/goals/${id}`); fetchGoals(); }},
    ]);
  };

  const totalTarget = goals.reduce((s, g) => s + Number(g.target_amount), 0);
  const totalSaved = goals.reduce((s, g) => s + Number(g.saved_amount), 0);

  return (
    <View style={styles.container}>
      <ScreenHeader
        title="Savings Goals"
        subtitle={`${goals.length} goals`}
        rightAction={{ label: '+ New', onPress: () => setShowAdd(true) }}
      />

      {/* Overview */}
      {goals.length > 0 && (
        <View style={styles.overview}>
          <Text style={styles.ovLabel}>Total Saved</Text>
          <Text style={styles.ovValue}>₱{totalSaved.toLocaleString('en-US', { minimumFractionDigits: 2 })}</Text>
          <Text style={styles.ovSub}>of ₱{totalTarget.toLocaleString('en-US', { minimumFractionDigits: 2 })} target</Text>
          <View style={styles.ovBar}>
            <View style={[styles.ovFill, { width: `${Math.min((totalSaved / (totalTarget || 1)) * 100, 100)}%` }]} />
          </View>
        </View>
      )}

      <FlatList
        data={goals}
        keyExtractor={item => String(item.id)}
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 32 }}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={fetchGoals} />}
        ListEmptyComponent={<EmptyState icon="🎯" title="No goals yet" subtitle="Set savings goals to track your progress" />}
        renderItem={({ item }) => {
          const saved = Number(item.saved_amount);
          const target = Number(item.target_amount);
          const pct = Math.min((saved / (target || 1)) * 100, 100);
          const completed = pct >= 100;
          return (
            <TouchableOpacity
              style={[styles.goalCard, { borderColor: item.color + '40' }]}
              onPress={() => { setShowSave(item); setSaveAmount(''); }}
              onLongPress={() => handleDelete(item.id)}
            >
              <View style={styles.goalHeader}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                  <View style={[styles.goalIcon, { backgroundColor: item.color + '20' }]}>
                    <Text style={{ fontSize: 22 }}>{item.icon}</Text>
                  </View>
                  <View>
                    <Text style={styles.goalTitle}>{item.title}</Text>
                    {item.deadline && (
                      <Text style={styles.goalDeadline}>Due {new Date(item.deadline).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</Text>
                    )}
                  </View>
                </View>
                {completed && <Text style={styles.completeBadge}>✅</Text>}
              </View>
              <View style={styles.goalAmounts}>
                <Text style={[styles.goalSaved, { color: item.color }]}>₱{saved.toLocaleString('en-US', { minimumFractionDigits: 2 })}</Text>
                <Text style={styles.goalTarget}>/ ₱{target.toLocaleString('en-US', { minimumFractionDigits: 2 })}</Text>
              </View>
              <View style={styles.goalBar}>
                <View style={[styles.goalFill, { width: `${pct}%`, backgroundColor: item.color }]} />
              </View>
              <Text style={[styles.goalPct, { color: item.color }]}>{pct.toFixed(0)}% complete</Text>
            </TouchableOpacity>
          );
        }}
      />

      {/* Add Savings Modal */}
      <Modal visible={!!showSave} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Add Savings to "{showSave?.title}"</Text>
            <Text style={styles.fieldLabel}>Amount to Save (₱)</Text>
            <TextInput
              style={styles.input}
              keyboardType="decimal-pad"
              value={saveAmount}
              onChangeText={setSaveAmount}
              placeholder="e.g. 500"
              placeholderTextColor={Colors.dark.textMuted}
            />
            <View style={styles.modalActions}>
              <TouchableOpacity style={styles.cancelBtn} onPress={() => setShowSave(null)}>
                <Text style={styles.cancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.saveBtn, { backgroundColor: showSave?.color || Colors.dark.primary }]} onPress={handleAddSavings}>
                <Text style={styles.saveText}>💰 Add Savings</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Create Goal Modal */}
      <Modal visible={showAdd} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>New Goal</Text>
            <Text style={styles.fieldLabel}>Goal Name</Text>
            <TextInput style={styles.input} value={form.title} onChangeText={v => setForm(f => ({ ...f, title: v }))} placeholder="e.g. New Laptop" placeholderTextColor={Colors.dark.textMuted} />
            <Text style={styles.fieldLabel}>Target Amount (₱)</Text>
            <TextInput style={styles.input} keyboardType="decimal-pad" value={form.target_amount} onChangeText={v => setForm(f => ({ ...f, target_amount: v }))} placeholder="e.g. 50000" placeholderTextColor={Colors.dark.textMuted} />
            <Text style={styles.fieldLabel}>Deadline (optional)</Text>
            <TextInput style={styles.input} value={form.deadline} onChangeText={v => setForm(f => ({ ...f, deadline: v }))} placeholder="YYYY-MM-DD" placeholderTextColor={Colors.dark.textMuted} />
            <Text style={styles.fieldLabel}>Icon</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 14 }}>
              {GOAL_ICONS.map(icon => (
                <TouchableOpacity key={icon} style={[styles.iconPick, form.icon === icon && { borderColor: form.color, backgroundColor: form.color + '20' }]} onPress={() => setForm(f => ({ ...f, icon }))}>
                  <Text style={{ fontSize: 22 }}>{icon}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
            <Text style={styles.fieldLabel}>Color</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 20 }}>
              {COLORS.map(c => (
                <TouchableOpacity key={c} style={[styles.colorPick, { backgroundColor: c }, form.color === c && { borderWidth: 3, borderColor: '#fff' }]} onPress={() => setForm(f => ({ ...f, color: c }))} />
              ))}
            </ScrollView>
            <View style={styles.modalActions}>
              <TouchableOpacity style={styles.cancelBtn} onPress={() => setShowAdd(false)}>
                <Text style={styles.cancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.saveBtn} onPress={handleCreate}>
                <Text style={styles.saveText}>Create Goal</Text>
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
  overview: {
    backgroundColor: Colors.dark.surface, borderRadius: 16, padding: 16, marginHorizontal: 20, marginBottom: 14,
    borderWidth: 1, borderColor: Colors.dark.primary + '30',
  },
  ovLabel: { fontSize: 12, color: Colors.dark.textSecondary, fontWeight: '600' },
  ovValue: { fontSize: 24, fontWeight: '800', color: Colors.dark.text, marginTop: 4 },
  ovSub: { fontSize: 13, color: Colors.dark.textMuted, marginTop: 2 },
  ovBar: { height: 6, backgroundColor: Colors.dark.border, borderRadius: 3, overflow: 'hidden', marginTop: 10 },
  ovFill: { height: '100%', borderRadius: 3, backgroundColor: Colors.dark.primary },
  goalCard: {
    backgroundColor: Colors.dark.surface, borderRadius: 16, padding: 16, marginBottom: 12,
    borderWidth: 1,
  },
  goalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  goalIcon: { width: 44, height: 44, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
  goalTitle: { fontSize: 16, fontWeight: '700', color: Colors.dark.text },
  goalDeadline: { fontSize: 12, color: Colors.dark.textMuted, marginTop: 2 },
  completeBadge: { fontSize: 24 },
  goalAmounts: { flexDirection: 'row', alignItems: 'baseline', gap: 4, marginBottom: 8 },
  goalSaved: { fontSize: 20, fontWeight: '800' },
  goalTarget: { fontSize: 14, color: Colors.dark.textMuted },
  goalBar: { height: 8, backgroundColor: Colors.dark.border, borderRadius: 4, overflow: 'hidden' },
  goalFill: { height: '100%', borderRadius: 4 },
  goalPct: { fontSize: 12, fontWeight: '700', marginTop: 6 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'flex-end' },
  modalContent: { backgroundColor: Colors.dark.surface, borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24, paddingBottom: 40 },
  modalTitle: { fontSize: 20, fontWeight: '800', color: Colors.dark.text, marginBottom: 20 },
  fieldLabel: { fontSize: 12, fontWeight: '700', color: Colors.dark.textSecondary, marginBottom: 8, textTransform: 'uppercase', letterSpacing: 0.5 },
  input: { backgroundColor: Colors.dark.background, borderRadius: 12, padding: 14, color: Colors.dark.text, fontSize: 16, borderWidth: 1, borderColor: Colors.dark.border, marginBottom: 14 },
  iconPick: { width: 48, height: 48, borderRadius: 12, justifyContent: 'center', alignItems: 'center', marginRight: 8, borderWidth: 1, borderColor: Colors.dark.border },
  colorPick: { width: 36, height: 36, borderRadius: 18, marginRight: 8 },
  modalActions: { flexDirection: 'row', gap: 12 },
  cancelBtn: { flex: 1, padding: 14, borderRadius: 12, backgroundColor: Colors.dark.background, alignItems: 'center', borderWidth: 1, borderColor: Colors.dark.border },
  cancelText: { color: Colors.dark.textSecondary, fontWeight: '700', fontSize: 15 },
  saveBtn: { flex: 1, padding: 14, borderRadius: 12, backgroundColor: Colors.dark.primary, alignItems: 'center' },
  saveText: { color: '#fff', fontWeight: '800', fontSize: 15 },
});
