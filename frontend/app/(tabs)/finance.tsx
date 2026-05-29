import React from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { Colors } from '../../constants/Colors';

const sections = [
  { title: 'Transactions', items: [
    { label: 'Expenses', icon: '💸', route: '/expense', color: '#EF4444' },
    { label: 'Income', icon: '💵', route: '/expense', color: '#10B981' },
  ]},
  { title: 'Planning', items: [
    { label: 'Budget Planner', icon: '📊', route: '/budget', color: '#6366F1' },
    { label: 'Bills & Subscriptions', icon: '🧾', route: '/bills', color: '#F59E0B' },
    { label: 'Savings Tracker', icon: '🏦', route: '/goals', color: '#06B6D4' },
  ]},
  { title: 'Analytics', items: [
    { label: 'Spending Analytics', icon: '📈', route: '/budget', color: '#8B5CF6' },
    { label: 'Net Worth', icon: '💎', route: '/budget', color: '#F97316' },
  ]},
];

export default function FinanceScreen() {
  const router = useRouter();
  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <Text style={styles.title}>Finance 💰</Text>
        <Text style={styles.subtitle}>Manage your money</Text>
      </View>
      {sections.map((section) => (
        <View key={section.title} style={styles.section}>
          <Text style={styles.sectionTitle}>{section.title}</Text>
          {section.items.map((item) => (
            <TouchableOpacity key={item.label} style={styles.row} onPress={() => router.push(item.route as any)}>
              <View style={[styles.iconBox, { backgroundColor: item.color + '20' }]}>
                <Text style={styles.rowIcon}>{item.icon}</Text>
              </View>
              <Text style={styles.rowLabel}>{item.label}</Text>
              <Text style={styles.chevron}>›</Text>
            </TouchableOpacity>
          ))}
        </View>
      ))}
      <View style={{ height: 32 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.dark.background },
  header: { paddingHorizontal: 20, paddingTop: 60, paddingBottom: 20 },
  title: { fontSize: 28, fontWeight: '800', color: Colors.dark.text },
  subtitle: { fontSize: 14, color: Colors.dark.textSecondary, marginTop: 4 },
  section: { paddingHorizontal: 20, marginBottom: 24 },
  sectionTitle: { fontSize: 13, fontWeight: '700', color: Colors.dark.textMuted, textTransform: 'uppercase', letterSpacing: 1, marginBottom: 10 },
  row: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: Colors.dark.surface, borderRadius: 14, padding: 14, marginBottom: 8,
    borderWidth: 1, borderColor: Colors.dark.border,
  },
  iconBox: { width: 40, height: 40, borderRadius: 10, justifyContent: 'center', alignItems: 'center', marginRight: 14 },
  rowIcon: { fontSize: 20 },
  rowLabel: { flex: 1, fontSize: 15, fontWeight: '600', color: Colors.dark.text },
  chevron: { fontSize: 22, color: Colors.dark.textMuted },
});
