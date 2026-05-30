import React, { useEffect, useState, useCallback } from 'react';
import {
  View, Text, FlatList, StyleSheet, TouchableOpacity,
  RefreshControl, Alert, Modal, TextInput,
} from 'react-native';
import { Colors } from '../../constants/Colors';
import { api } from '../../utils/api';
import ScreenHeader from '../../components/shared/ScreenHeader';
import EmptyState from '../../components/shared/EmptyState';

const PRIORITY_CONFIG: Record<string, { color: string; label: string; icon: string }> = {
  high: { color: '#EF4444', label: 'High', icon: '🔴' },
  medium: { color: '#F59E0B', label: 'Medium', icon: '🟡' },
  low: { color: '#10B981', label: 'Low', icon: '🟢' },
};

interface TaskItem {
  id: number; title: string; description: string;
  is_completed: boolean; priority: string; due_date: string | null;
}

export default function TasksScreen() {
  const [tasks, setTasks] = useState<TaskItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [showAdd, setShowAdd] = useState(false);
  const [filter, setFilter] = useState<'all' | 'active' | 'done'>('all');
  const [form, setForm] = useState({ title: '', description: '', priority: 'medium', due_date: '' });

  const fetchTasks = useCallback(async () => {
    setLoading(true);
    try { setTasks(await api.get('/tasks')); } catch (err) { console.error(err); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchTasks(); }, []);

  const handleCreate = async () => {
    if (!form.title) { Alert.alert('Validation', 'Enter a task title'); return; }
    try {
      await api.post('/tasks', { ...form, due_date: form.due_date || null });
      setShowAdd(false);
      setForm({ title: '', description: '', priority: 'medium', due_date: '' });
      fetchTasks();
    } catch (err: any) { Alert.alert('Error', err.message); }
  };

  const toggleTask = async (id: number) => {
    try { await api.post(`/tasks/${id}/toggle`, {}); fetchTasks(); }
    catch (err: any) { Alert.alert('Error', err.message); }
  };

  const handleDelete = (id: number) => {
    Alert.alert('Delete', 'Delete this task?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: async () => { await api.delete(`/tasks/${id}`); fetchTasks(); }},
    ]);
  };

  const filtered = filter === 'all' ? tasks
    : filter === 'active' ? tasks.filter(t => !t.is_completed)
    : tasks.filter(t => t.is_completed);

  const completed = tasks.filter(t => t.is_completed).length;
  const total = tasks.length;

  const filterBtns = [
    { label: `All (${total})`, value: 'all' as const },
    { label: `Active (${total - completed})`, value: 'active' as const },
    { label: `Done (${completed})`, value: 'done' as const },
  ];

  return (
    <View style={styles.container}>
      <ScreenHeader
        title="To-Do List"
        subtitle={`${completed}/${total} completed`}
        rightAction={{ label: '+ Task', onPress: () => setShowAdd(true) }}
      />

      {/* Progress */}
      {total > 0 && (
        <View style={styles.progressBox}>
          <View style={styles.progressBar}>
            <View style={[styles.progressFill, { width: `${(completed / total) * 100}%` }]} />
          </View>
          <Text style={styles.progressText}>{((completed / total) * 100).toFixed(0)}% done</Text>
        </View>
      )}

      {/* Filters */}
      <View style={styles.filters}>
        {filterBtns.map(f => (
          <TouchableOpacity
            key={f.value}
            style={[styles.filterPill, filter === f.value && styles.filterActive]}
            onPress={() => setFilter(f.value)}
          >
            <Text style={[styles.filterText, filter === f.value && styles.filterTextActive]}>{f.label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <FlatList
        data={filtered}
        keyExtractor={item => String(item.id)}
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 32 }}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={fetchTasks} />}
        ListEmptyComponent={<EmptyState icon="✅" title="No tasks" subtitle="Add tasks to stay organized" />}
        renderItem={({ item }) => {
          const prio = PRIORITY_CONFIG[item.priority] || PRIORITY_CONFIG.medium;
          return (
            <TouchableOpacity style={styles.taskCard} onLongPress={() => handleDelete(item.id)}>
              <TouchableOpacity
                style={[styles.checkBox, item.is_completed && { backgroundColor: Colors.dark.success, borderColor: Colors.dark.success }]}
                onPress={() => toggleTask(item.id)}
              >
                {item.is_completed && <Text style={styles.checkMark}>✓</Text>}
              </TouchableOpacity>
              <View style={{ flex: 1 }}>
                <Text style={[styles.taskTitle, item.is_completed && { textDecorationLine: 'line-through', opacity: 0.5 }]}>
                  {item.title}
                </Text>
                {item.description ? <Text style={styles.taskDesc} numberOfLines={1}>{item.description}</Text> : null}
                <View style={styles.taskMeta}>
                  <View style={[styles.prioBadge, { backgroundColor: prio.color + '20' }]}>
                    <Text style={[styles.prioText, { color: prio.color }]}>{prio.icon} {prio.label}</Text>
                  </View>
                  {item.due_date && (
                    <Text style={styles.dueText}>📅 {new Date(item.due_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</Text>
                  )}
                </View>
              </View>
            </TouchableOpacity>
          );
        }}
      />

      <Modal visible={showAdd} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>New Task</Text>
            <Text style={styles.fieldLabel}>Task Title</Text>
            <TextInput style={styles.input} value={form.title} onChangeText={v => setForm(f => ({ ...f, title: v }))} placeholder="What needs to be done?" placeholderTextColor={Colors.dark.textMuted} />
            <Text style={styles.fieldLabel}>Description (optional)</Text>
            <TextInput style={styles.input} value={form.description} onChangeText={v => setForm(f => ({ ...f, description: v }))} placeholder="Add details..." placeholderTextColor={Colors.dark.textMuted} />
            <Text style={styles.fieldLabel}>Priority</Text>
            <View style={styles.prioRow}>
              {Object.entries(PRIORITY_CONFIG).map(([key, cfg]) => (
                <TouchableOpacity
                  key={key}
                  style={[styles.prioOption, form.priority === key && { backgroundColor: cfg.color, borderColor: cfg.color }]}
                  onPress={() => setForm(f => ({ ...f, priority: key }))}
                >
                  <Text style={[styles.prioOptionText, form.priority === key && { color: '#fff' }]}>{cfg.icon} {cfg.label}</Text>
                </TouchableOpacity>
              ))}
            </View>
            <Text style={styles.fieldLabel}>Due Date (optional)</Text>
            <TextInput style={styles.input} value={form.due_date} onChangeText={v => setForm(f => ({ ...f, due_date: v }))} placeholder="YYYY-MM-DD" placeholderTextColor={Colors.dark.textMuted} />
            <View style={styles.modalActions}>
              <TouchableOpacity style={styles.cancelBtn} onPress={() => setShowAdd(false)}>
                <Text style={styles.cancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.saveBtn} onPress={handleCreate}>
                <Text style={styles.saveText}>Create Task</Text>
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
  progressBox: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 20, marginBottom: 14 },
  progressBar: { flex: 1, height: 8, backgroundColor: Colors.dark.border, borderRadius: 4, overflow: 'hidden' },
  progressFill: { height: '100%', borderRadius: 4, backgroundColor: Colors.dark.success },
  progressText: { fontSize: 13, fontWeight: '700', color: Colors.dark.success },
  filters: { flexDirection: 'row', gap: 8, paddingHorizontal: 20, marginBottom: 14 },
  filterPill: {
    paddingHorizontal: 14, paddingVertical: 7, borderRadius: 20,
    backgroundColor: Colors.dark.surface, borderWidth: 1, borderColor: Colors.dark.border,
  },
  filterActive: { backgroundColor: Colors.dark.primary, borderColor: Colors.dark.primary },
  filterText: { fontSize: 12, color: Colors.dark.textSecondary, fontWeight: '600' },
  filterTextActive: { color: '#fff' },
  taskCard: {
    flexDirection: 'row', alignItems: 'flex-start', gap: 14,
    backgroundColor: Colors.dark.surface, borderRadius: 14, padding: 14, marginBottom: 8,
    borderWidth: 1, borderColor: Colors.dark.border,
  },
  checkBox: {
    width: 28, height: 28, borderRadius: 8, borderWidth: 2,
    borderColor: Colors.dark.border, justifyContent: 'center', alignItems: 'center', marginTop: 2,
  },
  checkMark: { color: '#fff', fontWeight: '800', fontSize: 14 },
  taskTitle: { fontSize: 15, fontWeight: '700', color: Colors.dark.text },
  taskDesc: { fontSize: 12, color: Colors.dark.textMuted, marginTop: 2 },
  taskMeta: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 6 },
  prioBadge: { borderRadius: 6, paddingHorizontal: 8, paddingVertical: 3 },
  prioText: { fontSize: 11, fontWeight: '700' },
  dueText: { fontSize: 11, color: Colors.dark.textMuted },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'flex-end' },
  modalContent: { backgroundColor: Colors.dark.surface, borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24, paddingBottom: 40 },
  modalTitle: { fontSize: 20, fontWeight: '800', color: Colors.dark.text, marginBottom: 20 },
  fieldLabel: { fontSize: 12, fontWeight: '700', color: Colors.dark.textSecondary, marginBottom: 8, textTransform: 'uppercase', letterSpacing: 0.5 },
  input: { backgroundColor: Colors.dark.background, borderRadius: 12, padding: 14, color: Colors.dark.text, fontSize: 16, borderWidth: 1, borderColor: Colors.dark.border, marginBottom: 14 },
  prioRow: { flexDirection: 'row', gap: 8, marginBottom: 14 },
  prioOption: {
    flex: 1, paddingVertical: 10, borderRadius: 10, alignItems: 'center',
    backgroundColor: Colors.dark.background, borderWidth: 1, borderColor: Colors.dark.border,
  },
  prioOptionText: { fontSize: 12, fontWeight: '700', color: Colors.dark.textSecondary },
  modalActions: { flexDirection: 'row', gap: 12 },
  cancelBtn: { flex: 1, padding: 14, borderRadius: 12, backgroundColor: Colors.dark.background, alignItems: 'center', borderWidth: 1, borderColor: Colors.dark.border },
  cancelText: { color: Colors.dark.textSecondary, fontWeight: '700', fontSize: 15 },
  saveBtn: { flex: 1, padding: 14, borderRadius: 12, backgroundColor: Colors.dark.primary, alignItems: 'center' },
  saveText: { color: '#fff', fontWeight: '800', fontSize: 15 },
});
