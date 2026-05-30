import React, { useState } from 'react';
import {
  View, Text, TextInput, StyleSheet, TouchableOpacity,
  ScrollView, Alert, ActivityIndicator, KeyboardAvoidingView, Platform,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useTransactions } from '../../context/TransactionContext';
import { Colors } from '../../constants/Colors';
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES } from '../../constants';
import ScreenHeader from '../../components/shared/ScreenHeader';

export default function AddTransactionScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const { addTransaction } = useTransactions();

  const [type, setType] = useState<'expense' | 'income'>(
    params.type === 'income' ? 'income' : 'expense'
  );
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [loading, setLoading] = useState(false);

  const categories = type === 'expense' ? EXPENSE_CATEGORIES : INCOME_CATEGORIES;

  const handleSave = async () => {
    if (!amount || !category) {
      Alert.alert('Validation', 'Please enter an amount and select a category');
      return;
    }
    if (isNaN(parseFloat(amount)) || parseFloat(amount) <= 0) {
      Alert.alert('Validation', 'Please enter a valid amount');
      return;
    }
    setLoading(true);
    try {
      await addTransaction({ type, amount: parseFloat(amount), category, description, date });
      router.back();
    } catch (err: any) {
      Alert.alert('Error', err.message || 'Failed to save');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScreenHeader title="Add Transaction" />
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>

        {/* Type Toggle */}
        <View style={styles.typeToggle}>
          {(['expense', 'income'] as const).map(t => (
            <TouchableOpacity
              key={t}
              style={[styles.typeBtn, type === t && { backgroundColor: t === 'expense' ? Colors.dark.danger : Colors.dark.success }]}
              onPress={() => { setType(t); setCategory(''); }}
            >
              <Text style={[styles.typeBtnText, type === t && { color: '#fff' }]}>
                {t === 'expense' ? '💸 Expense' : '💵 Income'}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Amount */}
        <View style={styles.amountBox}>
          <Text style={styles.currencySymbol}>₱</Text>
          <TextInput
            style={styles.amountInput}
            placeholder="0.00"
            placeholderTextColor={Colors.dark.textMuted}
            value={amount}
            onChangeText={setAmount}
            keyboardType="decimal-pad"
          />
        </View>

        {/* Category Grid */}
        <Text style={styles.sectionLabel}>Category</Text>
        <View style={styles.categoryGrid}>
          {categories.map(cat => (
            <TouchableOpacity
              key={cat.value}
              style={[
                styles.catChip,
                category === cat.value && { backgroundColor: cat.color, borderColor: cat.color },
              ]}
              onPress={() => setCategory(cat.value)}
            >
              <Text style={styles.catEmoji}>{cat.icon}</Text>
              <Text style={[styles.catLabel, category === cat.value && { color: '#fff' }]} numberOfLines={1}>
                {cat.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Description */}
        <Text style={styles.sectionLabel}>Description (optional)</Text>
        <TextInput
          style={styles.input}
          placeholder="What was this for?"
          placeholderTextColor={Colors.dark.textMuted}
          value={description}
          onChangeText={setDescription}
        />

        {/* Date */}
        <Text style={styles.sectionLabel}>Date</Text>
        <TextInput
          style={styles.input}
          value={date}
          onChangeText={setDate}
          placeholder="YYYY-MM-DD"
          placeholderTextColor={Colors.dark.textMuted}
        />

        <TouchableOpacity style={styles.saveBtn} onPress={handleSave} disabled={loading}>
          {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.saveBtnText}>Save Transaction</Text>}
        </TouchableOpacity>

        <View style={{ height: 40 }} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.dark.background },
  scroll: { padding: 20 },
  typeToggle: { flexDirection: 'row', gap: 10, marginBottom: 20 },
  typeBtn: {
    flex: 1, paddingVertical: 12, borderRadius: 12,
    backgroundColor: Colors.dark.surface,
    alignItems: 'center', borderWidth: 1, borderColor: Colors.dark.border,
  },
  typeBtnText: { fontSize: 15, fontWeight: '700', color: Colors.dark.textSecondary },
  amountBox: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: Colors.dark.surface, borderRadius: 16, padding: 16,
    borderWidth: 1, borderColor: Colors.dark.border, marginBottom: 20,
  },
  currencySymbol: { fontSize: 28, color: Colors.dark.textSecondary, marginRight: 8 },
  amountInput: { flex: 1, fontSize: 36, fontWeight: '800', color: Colors.dark.text },
  sectionLabel: { fontSize: 13, fontWeight: '700', color: Colors.dark.textSecondary, marginBottom: 10, textTransform: 'uppercase', letterSpacing: 0.5 },
  categoryGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 20 },
  catChip: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    backgroundColor: Colors.dark.surface, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 8,
    borderWidth: 1, borderColor: Colors.dark.border,
  },
  catEmoji: { fontSize: 16 },
  catLabel: { fontSize: 12, fontWeight: '600', color: Colors.dark.textSecondary, maxWidth: 80 },
  input: {
    backgroundColor: Colors.dark.surface, borderRadius: 12, padding: 14,
    fontSize: 15, color: Colors.dark.text,
    borderWidth: 1, borderColor: Colors.dark.border, marginBottom: 16,
  },
  saveBtn: {
    backgroundColor: Colors.dark.primary, borderRadius: 14,
    padding: 16, alignItems: 'center', marginTop: 8,
  },
  saveBtnText: { color: '#fff', fontWeight: '800', fontSize: 16 },
});
