import React, { useEffect, useState, useCallback } from 'react';
import {
  View, Text, FlatList, StyleSheet, TouchableOpacity,
  RefreshControl, Alert, Modal, TextInput, Clipboard,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Colors } from '../../constants/Colors';
import ScreenHeader from '../../components/shared/ScreenHeader';
import EmptyState from '../../components/shared/EmptyState';

// Passwords are stored LOCAL-ONLY in AsyncStorage for security
const PASSWORDS_KEY = 'skywise_passwords';

interface PasswordItem {
  id: string; title: string; username: string; password: string;
  url: string; category: string; createdAt: string;
}

const CATEGORIES = ['Social', 'Email', 'Banking', 'Shopping', 'Work', 'Other'];

export default function PasswordsScreen() {
  const [entries, setEntries] = useState<PasswordItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [showAdd, setShowAdd] = useState(false);
  const [showItem, setShowItem] = useState<PasswordItem | null>(null);
  const [showPw, setShowPw] = useState(false);
  const [form, setForm] = useState({ title: '', username: '', password: '', url: '', category: 'Other' });

  const loadPasswords = useCallback(async () => {
    setLoading(true);
    try {
      const raw = await AsyncStorage.getItem(PASSWORDS_KEY);
      setEntries(raw ? JSON.parse(raw) : []);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { loadPasswords(); }, []);

  const saveAll = async (data: PasswordItem[]) => {
    await AsyncStorage.setItem(PASSWORDS_KEY, JSON.stringify(data));
    setEntries(data);
  };

  const handleAdd = async () => {
    if (!form.title || !form.password) {
      Alert.alert('Validation', 'Title and password required'); return;
    }
    const newEntry: PasswordItem = {
      id: Date.now().toString(),
      ...form,
      createdAt: new Date().toISOString(),
    };
    await saveAll([newEntry, ...entries]);
    setShowAdd(false);
    setForm({ title: '', username: '', password: '', url: '', category: 'Other' });
  };

  const handleDelete = (id: string) => {
    Alert.alert('Delete', 'Remove this entry?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: async () => {
        await saveAll(entries.filter(e => e.id !== id));
        setShowItem(null);
      }},
    ]);
  };

  const copyToClipboard = (text: string, label: string) => {
    Clipboard.setString(text);
    Alert.alert('Copied', `${label} copied to clipboard`);
  };

  const generatePassword = () => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*';
    let pw = '';
    for (let i = 0; i < 16; i++) pw += chars.charAt(Math.floor(Math.random() * chars.length));
    setForm(f => ({ ...f, password: pw }));
  };

  const getCatIcon = (cat: string) => {
    const icons: Record<string, string> = { Social: '👥', Email: '📧', Banking: '🏦', Shopping: '🛍️', Work: '💼', Other: '🔑' };
    return icons[cat] || '🔑';
  };

  return (
    <View style={styles.container}>
      <ScreenHeader
        title="Passwords"
        subtitle={`${entries.length} saved • Local only`}
        rightAction={{ label: '+ Add', onPress: () => setShowAdd(true) }}
      />

      <FlatList
        data={entries}
        keyExtractor={item => item.id}
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 32 }}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={loadPasswords} />}
        ListEmptyComponent={<EmptyState icon="🔑" title="No passwords saved" subtitle="Your passwords are stored locally on this device only" />}
        renderItem={({ item }) => (
          <TouchableOpacity style={styles.entryCard} onPress={() => { setShowItem(item); setShowPw(false); }}>
            <View style={[styles.entryIcon, { backgroundColor: Colors.dark.secondary + '20' }]}>
              <Text style={{ fontSize: 22 }}>{getCatIcon(item.category)}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.entryTitle}>{item.title}</Text>
              <Text style={styles.entryUser}>{item.username || 'No username'}</Text>
            </View>
            <View style={[styles.catBadge, {}]}>
              <Text style={styles.catBadgeText}>{item.category}</Text>
            </View>
          </TouchableOpacity>
        )}
      />

      {/* View Entry Modal */}
      <Modal visible={!!showItem} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>{showItem?.title}</Text>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Username</Text>
              <TouchableOpacity onPress={() => showItem?.username && copyToClipboard(showItem.username, 'Username')}>
                <Text style={styles.detailValue}>{showItem?.username || '—'} 📋</Text>
              </TouchableOpacity>
            </View>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Password</Text>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                <Text style={styles.detailValue}>{showPw ? showItem?.password : '••••••••••'}</Text>
                <TouchableOpacity onPress={() => setShowPw(!showPw)}>
                  <Text style={{ fontSize: 16 }}>{showPw ? '🙈' : '👁️'}</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={() => showItem?.password && copyToClipboard(showItem.password, 'Password')}>
                  <Text style={{ fontSize: 16 }}>📋</Text>
                </TouchableOpacity>
              </View>
            </View>
            {showItem?.url ? (
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>URL</Text>
                <Text style={styles.detailValue}>{showItem.url}</Text>
              </View>
            ) : null}
            <View style={styles.modalActions}>
              <TouchableOpacity style={[styles.cancelBtn, { borderColor: Colors.dark.danger }]} onPress={() => showItem && handleDelete(showItem.id)}>
                <Text style={[styles.cancelText, { color: Colors.dark.danger }]}>Delete</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.saveBtn} onPress={() => setShowItem(null)}>
                <Text style={styles.saveText}>Close</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Add Entry Modal */}
      <Modal visible={showAdd} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>New Password</Text>
            <Text style={styles.fieldLabel}>Title</Text>
            <TextInput style={styles.input} value={form.title} onChangeText={v => setForm(f => ({ ...f, title: v }))} placeholder="e.g. Facebook" placeholderTextColor={Colors.dark.textMuted} />
            <Text style={styles.fieldLabel}>Username / Email</Text>
            <TextInput style={styles.input} value={form.username} onChangeText={v => setForm(f => ({ ...f, username: v }))} placeholder="username@email.com" placeholderTextColor={Colors.dark.textMuted} autoCapitalize="none" />
            <Text style={styles.fieldLabel}>Password</Text>
            <View style={{ flexDirection: 'row', gap: 8, marginBottom: 14 }}>
              <TextInput style={[styles.input, { flex: 1, marginBottom: 0 }]} value={form.password} onChangeText={v => setForm(f => ({ ...f, password: v }))} placeholder="Enter password" placeholderTextColor={Colors.dark.textMuted} secureTextEntry />
              <TouchableOpacity style={styles.genBtn} onPress={generatePassword}>
                <Text style={styles.genBtnText}>🎲</Text>
              </TouchableOpacity>
            </View>
            <Text style={styles.fieldLabel}>URL (optional)</Text>
            <TextInput style={styles.input} value={form.url} onChangeText={v => setForm(f => ({ ...f, url: v }))} placeholder="https://..." placeholderTextColor={Colors.dark.textMuted} autoCapitalize="none" />
            <Text style={styles.fieldLabel}>Category</Text>
            <View style={styles.catRow}>
              {CATEGORIES.map(cat => (
                <TouchableOpacity key={cat} style={[styles.catChip, form.category === cat && { backgroundColor: Colors.dark.primary, borderColor: Colors.dark.primary }]} onPress={() => setForm(f => ({ ...f, category: cat }))}>
                  <Text style={[styles.catChipText, form.category === cat && { color: '#fff' }]}>{getCatIcon(cat)} {cat}</Text>
                </TouchableOpacity>
              ))}
            </View>
            <View style={styles.modalActions}>
              <TouchableOpacity style={styles.cancelBtn} onPress={() => setShowAdd(false)}>
                <Text style={styles.cancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.saveBtn} onPress={handleAdd}>
                <Text style={styles.saveText}>Save</Text>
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
  entryCard: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    backgroundColor: Colors.dark.surface, borderRadius: 14, padding: 14, marginBottom: 8,
    borderWidth: 1, borderColor: Colors.dark.border,
  },
  entryIcon: { width: 48, height: 48, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
  entryTitle: { fontSize: 15, fontWeight: '700', color: Colors.dark.text },
  entryUser: { fontSize: 12, color: Colors.dark.textMuted, marginTop: 2 },
  catBadge: { backgroundColor: Colors.dark.background, borderRadius: 6, paddingHorizontal: 8, paddingVertical: 4 },
  catBadgeText: { fontSize: 10, fontWeight: '700', color: Colors.dark.textMuted, textTransform: 'uppercase' },
  detailRow: { marginBottom: 16 },
  detailLabel: { fontSize: 12, fontWeight: '700', color: Colors.dark.textMuted, marginBottom: 4, textTransform: 'uppercase' },
  detailValue: { fontSize: 16, color: Colors.dark.text, fontWeight: '600' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'flex-end' },
  modalContent: { backgroundColor: Colors.dark.surface, borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24, paddingBottom: 40, maxHeight: '90%' },
  modalTitle: { fontSize: 20, fontWeight: '800', color: Colors.dark.text, marginBottom: 20 },
  fieldLabel: { fontSize: 12, fontWeight: '700', color: Colors.dark.textSecondary, marginBottom: 8, textTransform: 'uppercase', letterSpacing: 0.5 },
  input: { backgroundColor: Colors.dark.background, borderRadius: 12, padding: 14, color: Colors.dark.text, fontSize: 16, borderWidth: 1, borderColor: Colors.dark.border, marginBottom: 14 },
  genBtn: { width: 50, justifyContent: 'center', alignItems: 'center', backgroundColor: Colors.dark.background, borderRadius: 12, borderWidth: 1, borderColor: Colors.dark.border },
  genBtnText: { fontSize: 24 },
  catRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 20 },
  catChip: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 10, backgroundColor: Colors.dark.background, borderWidth: 1, borderColor: Colors.dark.border },
  catChipText: { fontSize: 12, fontWeight: '600', color: Colors.dark.textSecondary },
  modalActions: { flexDirection: 'row', gap: 12 },
  cancelBtn: { flex: 1, padding: 14, borderRadius: 12, backgroundColor: Colors.dark.background, alignItems: 'center', borderWidth: 1, borderColor: Colors.dark.border },
  cancelText: { color: Colors.dark.textSecondary, fontWeight: '700', fontSize: 15 },
  saveBtn: { flex: 1, padding: 14, borderRadius: 12, backgroundColor: Colors.dark.primary, alignItems: 'center' },
  saveText: { color: '#fff', fontWeight: '800', fontSize: 15 },
});
