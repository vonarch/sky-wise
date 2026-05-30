import React, { useEffect, useState, useCallback } from 'react';
import {
  View, Text, FlatList, StyleSheet, TouchableOpacity,
  RefreshControl, Alert, Modal, TextInput, ScrollView,
} from 'react-native';
import { Colors } from '../../constants/Colors';
import { HABIT_ICONS } from '../../constants';
import { api } from '../../utils/api';
import ScreenHeader from '../../components/shared/ScreenHeader';
import EmptyState from '../../components/shared/EmptyState';

const COLORS = ['#F97316', '#10B981', '#6366F1', '#EF4444', '#06B6D4', '#8B5CF6', '#EC4899', '#F59E0B'];

interface HabitItem {
  id: number; title: string; icon: string; color: string;
  frequency: string; streak: number; completedDates: string[];
}

export default function HabitsScreen() {
  const [habits, setHabits] = useState<HabitItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ title: '', icon: '💪', color: '#F97316', frequency: 'daily' });

  const today = new Date().toISOString().split('T')[0];

  const fetchHabits = useCallback(async () => {
    setLoading(true);
    try { setHabits(await api.get('/habits')); } catch (err) { console.error(err); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchHabits(); }, []);

  const toggleHabit = async (id: number) => {
    try {
      await api.post(`/habits/${id}/toggle`, { date: today });
      fetchHabits();
    } catch (err: any) { Alert.alert('Error', err.message); }
  };

  const handleCreate = async () => {
    if (!form.title) { Alert.alert('Validation', 'Enter a habit name'); return; }
    try {
      await api.post('/habits', form);
      setShowAdd(false);
      setForm({ title: '', icon: '💪', color: '#F97316', frequency: 'daily' });
      fetchHabits();
    } catch (err: any) { Alert.alert('Error', err.message); }
  };

  const handleDelete = (id: number) => {
    Alert.alert('Delete', 'Remove this habit?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: async () => { await api.delete(`/habits/${id}`); fetchHabits(); }},
    ]);
  };

  const completedToday = habits.filter(h => h.completedDates?.includes(today)).length;

  // Generate last 7 days for mini calendar
  const last7 = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    return d.toISOString().split('T')[0];
  });

  return (
    <View style={styles.container}>
      <ScreenHeader
        title="Habit Tracker"
        subtitle={`${completedToday}/${habits.length} done today`}
        rightAction={{ label: '+ New', onPress: () => setShowAdd(true) }}
      />

      <FlatList
        data={habits}
        keyExtractor={item => String(item.id)}
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 32 }}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={fetchHabits} />}
        ListEmptyComponent={<EmptyState icon="🔥" title="No habits yet" subtitle="Start building positive daily habits" />}
        renderItem={({ item }) => {
          const isDoneToday = item.completedDates?.includes(today);
          return (
            <TouchableOpacity
              style={[styles.habitCard, isDoneToday && { borderColor: item.color + '60' }]}
              onLongPress={() => handleDelete(item.id)}
            >
              <View style={styles.habitTop}>
                <TouchableOpacity
                  style={[styles.checkBox, isDoneToday && { backgroundColor: item.color, borderColor: item.color }]}
                  onPress={() => toggleHabit(item.id)}
                >
                  {isDoneToday && <Text style={styles.checkMark}>✓</Text>}
                </TouchableOpacity>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.habitTitle, isDoneToday && { textDecorationLine: 'line-through', opacity: 0.6 }]}>{item.icon} {item.title}</Text>
                  <Text style={styles.habitStreak}>🔥 {item.streak || 0} day streak</Text>
                </View>
              </View>
              {/* Mini week calendar */}
              <View style={styles.weekRow}>
                {last7.map(day => {
                  const done = item.completedDates?.includes(day);
                  const isToday = day === today;
                  return (
                    <View key={day} style={[styles.dayDot, done && { backgroundColor: item.color }, isToday && !done && { borderColor: item.color }]}>
                      <Text style={[styles.dayLabel, done && { color: '#fff' }]}>
                        {new Date(day).toLocaleDateString('en-US', { weekday: 'narrow' })}
                      </Text>
                    </View>
                  );
                })}
              </View>
            </TouchableOpacity>
          );
        }}
      />

      {/* Create Habit Modal */}
      <Modal visible={showAdd} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>New Habit</Text>
            <Text style={styles.fieldLabel}>Habit Name</Text>
            <TextInput style={styles.input} value={form.title} onChangeText={v => setForm(f => ({ ...f, title: v }))} placeholder="e.g. Exercise 30 min" placeholderTextColor={Colors.dark.textMuted} />
            <Text style={styles.fieldLabel}>Icon</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 14 }}>
              {HABIT_ICONS.map(icon => (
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
              <TouchableOpacity style={[styles.saveBtn, { backgroundColor: form.color }]} onPress={handleCreate}>
                <Text style={styles.saveText}>Create Habit</Text>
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
  habitCard: {
    backgroundColor: Colors.dark.surface, borderRadius: 16, padding: 16, marginBottom: 12,
    borderWidth: 1, borderColor: Colors.dark.border,
  },
  habitTop: { flexDirection: 'row', alignItems: 'center', gap: 14, marginBottom: 12 },
  checkBox: {
    width: 32, height: 32, borderRadius: 8, borderWidth: 2,
    borderColor: Colors.dark.border, justifyContent: 'center', alignItems: 'center',
  },
  checkMark: { color: '#fff', fontWeight: '800', fontSize: 16 },
  habitTitle: { fontSize: 16, fontWeight: '700', color: Colors.dark.text },
  habitStreak: { fontSize: 12, color: Colors.dark.textMuted, marginTop: 2 },
  weekRow: { flexDirection: 'row', justifyContent: 'space-between' },
  dayDot: {
    width: 36, height: 36, borderRadius: 8, justifyContent: 'center', alignItems: 'center',
    backgroundColor: Colors.dark.background, borderWidth: 1, borderColor: Colors.dark.border,
  },
  dayLabel: { fontSize: 11, fontWeight: '700', color: Colors.dark.textMuted },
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
  saveBtn: { flex: 1, padding: 14, borderRadius: 12, alignItems: 'center' },
  saveText: { color: '#fff', fontWeight: '800', fontSize: 15 },
});
