import React from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { Colors } from '../../constants/Colors';

const tools = [
  { label: 'Habit Tracker', icon: '🔥', route: '/habits', color: '#F97316', desc: 'Build daily streaks' },
  { label: 'To-Do List', icon: '✅', route: '/tasks', color: '#10B981', desc: 'Manage tasks & priorities' },
  { label: 'Notes & Journal', icon: '📝', route: '/notes', color: '#8B5CF6', desc: 'Quick notes & entries' },
  { label: 'Password Manager', icon: '🔑', route: '/passwords', color: '#06B6D4', desc: 'Secure your credentials' },
  { label: 'Secure Vault', icon: '🔒', route: '/vault', color: '#64748B', desc: 'Store important docs' },
  { label: 'Currency Converter', icon: '💱', route: '/bills', color: '#F59E0B', desc: 'Convert currencies fast' },
];

export default function MoreScreen() {
  const router = useRouter();
  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <Text style={styles.title}>More Tools ⚡</Text>
        <Text style={styles.subtitle}>Productivity & security</Text>
      </View>
      <View style={styles.grid}>
        {tools.map((tool) => (
          <TouchableOpacity key={tool.label} style={styles.card} onPress={() => router.push(tool.route as any)}>
            <View style={[styles.iconBox, { backgroundColor: tool.color + '20' }]}>
              <Text style={styles.cardIcon}>{tool.icon}</Text>
            </View>
            <Text style={styles.cardLabel}>{tool.label}</Text>
            <Text style={styles.cardDesc}>{tool.desc}</Text>
          </TouchableOpacity>
        ))}
      </View>
      <View style={{ height: 32 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.dark.background },
  header: { paddingHorizontal: 20, paddingTop: 60, paddingBottom: 20 },
  title: { fontSize: 28, fontWeight: '800', color: Colors.dark.text },
  subtitle: { fontSize: 14, color: Colors.dark.textSecondary, marginTop: 4 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: 16, gap: 12 },
  card: {
    width: '47%', backgroundColor: Colors.dark.surface,
    borderRadius: 16, padding: 16,
    borderWidth: 1, borderColor: Colors.dark.border,
  },
  iconBox: { width: 48, height: 48, borderRadius: 14, justifyContent: 'center', alignItems: 'center', marginBottom: 10 },
  cardIcon: { fontSize: 24 },
  cardLabel: { fontSize: 14, fontWeight: '700', color: Colors.dark.text },
  cardDesc: { fontSize: 12, color: Colors.dark.textSecondary, marginTop: 4 },
});
