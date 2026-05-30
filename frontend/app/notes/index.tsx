import React, { useEffect, useState, useCallback } from 'react';
import {
  View, Text, FlatList, StyleSheet, TouchableOpacity,
  RefreshControl, Alert, Modal, TextInput, ScrollView,
} from 'react-native';
import { Colors } from '../../constants/Colors';
import { api } from '../../utils/api';
import ScreenHeader from '../../components/shared/ScreenHeader';
import EmptyState from '../../components/shared/EmptyState';

const NOTE_COLORS = ['#1E293B', '#6366F1', '#10B981', '#F59E0B', '#EF4444', '#06B6D4', '#8B5CF6', '#EC4899'];

interface NoteItem {
  id: number; title: string; content: string; color: string;
  is_pinned: boolean; created_at: string; updated_at: string;
}

export default function NotesScreen() {
  const [notes, setNotes] = useState<NoteItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [showEditor, setShowEditor] = useState(false);
  const [editing, setEditing] = useState<NoteItem | null>(null);
  const [form, setForm] = useState({ title: '', content: '', color: '#1E293B' });

  const fetchNotes = useCallback(async () => {
    setLoading(true);
    try { setNotes(await api.get('/notes')); } catch (err) { console.error(err); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchNotes(); }, []);

  const openCreate = () => {
    setEditing(null);
    setForm({ title: '', content: '', color: '#1E293B' });
    setShowEditor(true);
  };

  const openEdit = (note: NoteItem) => {
    setEditing(note);
    setForm({ title: note.title, content: note.content, color: note.color });
    setShowEditor(true);
  };

  const handleSave = async () => {
    if (!form.title) { Alert.alert('Validation', 'Enter a title'); return; }
    try {
      if (editing) {
        await api.put(`/notes/${editing.id}`, form);
      } else {
        await api.post('/notes', form);
      }
      setShowEditor(false);
      fetchNotes();
    } catch (err: any) { Alert.alert('Error', err.message); }
  };

  const handlePin = async (id: number) => {
    try { await api.post(`/notes/${id}/pin`, {}); fetchNotes(); }
    catch (err: any) { Alert.alert('Error', err.message); }
  };

  const handleDelete = (id: number) => {
    Alert.alert('Delete', 'Delete this note?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: async () => { await api.delete(`/notes/${id}`); fetchNotes(); }},
    ]);
  };

  return (
    <View style={styles.container}>
      <ScreenHeader
        title="Notes"
        subtitle={`${notes.length} notes`}
        rightAction={{ label: '+ New', onPress: openCreate }}
      />

      <FlatList
        data={notes}
        keyExtractor={item => String(item.id)}
        numColumns={2}
        columnWrapperStyle={{ gap: 10, paddingHorizontal: 20 }}
        contentContainerStyle={{ gap: 10, paddingBottom: 32 }}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={fetchNotes} />}
        ListEmptyComponent={<EmptyState icon="📝" title="No notes yet" subtitle="Capture your thoughts and ideas" />}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={[styles.noteCard, { backgroundColor: item.color || Colors.dark.surface }]}
            onPress={() => openEdit(item)}
            onLongPress={() => handleDelete(item.id)}
          >
            {item.is_pinned && <Text style={styles.pinIcon}>📌</Text>}
            <Text style={styles.noteTitle} numberOfLines={2}>{item.title}</Text>
            {item.content ? (
              <Text style={styles.noteContent} numberOfLines={4}>{item.content}</Text>
            ) : null}
            <Text style={styles.noteDate}>
              {new Date(item.updated_at || item.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
            </Text>
            <TouchableOpacity style={styles.pinBtn} onPress={() => handlePin(item.id)}>
              <Text style={{ fontSize: 14 }}>{item.is_pinned ? '📌' : '📍'}</Text>
            </TouchableOpacity>
          </TouchableOpacity>
        )}
      />

      {/* Editor Modal */}
      <Modal visible={showEditor} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>{editing ? 'Edit Note' : 'New Note'}</Text>
            <TextInput
              style={styles.input}
              value={form.title}
              onChangeText={v => setForm(f => ({ ...f, title: v }))}
              placeholder="Title"
              placeholderTextColor={Colors.dark.textMuted}
            />
            <TextInput
              style={[styles.input, styles.contentInput]}
              value={form.content}
              onChangeText={v => setForm(f => ({ ...f, content: v }))}
              placeholder="Write your note..."
              placeholderTextColor={Colors.dark.textMuted}
              multiline
              textAlignVertical="top"
            />
            <Text style={styles.fieldLabel}>Color</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 20 }}>
              {NOTE_COLORS.map(c => (
                <TouchableOpacity key={c} style={[styles.colorPick, { backgroundColor: c }, form.color === c && { borderWidth: 3, borderColor: '#fff' }]} onPress={() => setForm(f => ({ ...f, color: c }))} />
              ))}
            </ScrollView>
            <View style={styles.modalActions}>
              <TouchableOpacity style={styles.cancelBtn} onPress={() => setShowEditor(false)}>
                <Text style={styles.cancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.saveBtn} onPress={handleSave}>
                <Text style={styles.saveText}>{editing ? 'Update' : 'Create'}</Text>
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
  noteCard: {
    flex: 1, borderRadius: 16, padding: 14, minHeight: 140,
    borderWidth: 1, borderColor: Colors.dark.border, position: 'relative',
  },
  pinIcon: { position: 'absolute', top: 8, right: 8, fontSize: 14 },
  noteTitle: { fontSize: 15, fontWeight: '700', color: Colors.dark.text, marginBottom: 6 },
  noteContent: { fontSize: 12, color: Colors.dark.textSecondary, lineHeight: 18 },
  noteDate: { fontSize: 11, color: Colors.dark.textMuted, marginTop: 'auto', paddingTop: 8 },
  pinBtn: { position: 'absolute', bottom: 8, right: 8 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'flex-end' },
  modalContent: { backgroundColor: Colors.dark.surface, borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24, paddingBottom: 40, maxHeight: '85%' },
  modalTitle: { fontSize: 20, fontWeight: '800', color: Colors.dark.text, marginBottom: 20 },
  fieldLabel: { fontSize: 12, fontWeight: '700', color: Colors.dark.textSecondary, marginBottom: 8, textTransform: 'uppercase', letterSpacing: 0.5 },
  input: { backgroundColor: Colors.dark.background, borderRadius: 12, padding: 14, color: Colors.dark.text, fontSize: 16, borderWidth: 1, borderColor: Colors.dark.border, marginBottom: 14 },
  contentInput: { height: 160 },
  colorPick: { width: 36, height: 36, borderRadius: 18, marginRight: 8 },
  modalActions: { flexDirection: 'row', gap: 12 },
  cancelBtn: { flex: 1, padding: 14, borderRadius: 12, backgroundColor: Colors.dark.background, alignItems: 'center', borderWidth: 1, borderColor: Colors.dark.border },
  cancelText: { color: Colors.dark.textSecondary, fontWeight: '700', fontSize: 15 },
  saveBtn: { flex: 1, padding: 14, borderRadius: 12, backgroundColor: Colors.dark.primary, alignItems: 'center' },
  saveText: { color: '#fff', fontWeight: '800', fontSize: 15 },
});
