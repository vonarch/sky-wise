import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, RefreshControl } from 'react-native';
import { useRouter } from 'expo-router';
import { Colors } from '../../constants/Colors';
import { api } from '../../utils/api';

interface GoalItem {
  id: number; title: string; icon: string; target_amount: number; saved_amount: number; color: string;
}

interface HabitItem {
  id: number; title: string; icon: string; color: string; streak: number; completedDates: string[];
}

export default function GoalsTabScreen() {
  const router = useRouter();
  const [goals, setGoals] = useState<GoalItem[]>([]);
  const [habits, setHabits] = useState<HabitItem[]>([]);
  const [loading, setLoading] = useState(false);
  const today = new Date().toISOString().split('T')[0];

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [gData, hData] = await Promise.all([
        api.get('/goals').catch(() => []),
        api.get('/habits').catch(() => []),
      ]);
      setGoals(gData);
      setHabits(hData);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, []);

  const totalSaved = goals.reduce((s, g) => s + Number(g.saved_amount), 0);
  const totalTarget = goals.reduce((s, g) => s + Number(g.target_amount), 0);
  const habitsDone = habits.filter(h => h.completedDates?.includes(today)).length;

  return (
    <ScrollView
      style={styles.container}
      showsVerticalScrollIndicator={false}
      refreshControl={<RefreshControl refreshing={loading} onRefresh={fetchData} />}
    >
      <View style={styles.header}>
        <Text style={styles.title}>Goals & Habits 🎯</Text>
        <Text style={styles.subtitle}>Track your personal growth</Text>
      </View>

      {/* Unified Overview Cards */}
      <View style={styles.row}>
        {/* Savings Goals Box */}
        <TouchableOpacity style={styles.card} onPress={() => router.push('/goals')}>
          <View style={[styles.iconBox, { backgroundColor: '#6366F120' }]}>
            <Text style={styles.cardIcon}>🎯</Text>
          </View>
          <Text style={styles.cardTitle}>Savings Goals</Text>
          <Text style={styles.cardValue}>{goals.length}</Text>
          <Text style={styles.cardLabel}>₱{totalSaved.toLocaleString()} saved</Text>
          <Text style={styles.linkText}>Manage →</Text>
        </TouchableOpacity>

        {/* Habit Tracker Box */}
        <TouchableOpacity style={styles.card} onPress={() => router.push('/habits')}>
          <View style={[styles.iconBox, { backgroundColor: '#F9731620' }]}>
            <Text style={styles.cardIcon}>🔥</Text>
          </View>
          <Text style={styles.cardTitle}>Habits</Text>
          <Text style={styles.cardValue}>{habitsDone}/{habits.length}</Text>
          <Text style={styles.cardLabel}>Completed today</Text>
          <Text style={styles.linkText}>Track →</Text>
        </TouchableOpacity>
      </View>

      {/* Goals Preview */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Savings Progress</Text>
          <TouchableOpacity onPress={() => router.push('/goals')}>
            <Text style={styles.sectionLink}>See All</Text>
          </TouchableOpacity>
        </View>

        {goals.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyIcon}>🎯</Text>
            <Text style={styles.emptyText}>No goals set yet</Text>
          </View>
        ) : (
          goals.slice(0, 3).map(goal => {
            const saved = Number(goal.saved_amount);
            const target = Number(goal.target_amount);
            const pct = Math.min((saved / (target || 1)) * 100, 100);
            return (
              <View key={goal.id} style={styles.previewItem}>
                <View style={styles.itemHeader}>
                  <Text style={styles.itemEmoji}>{goal.icon}</Text>
                  <Text style={styles.itemName}>{goal.title}</Text>
                  <Text style={[styles.itemPct, { color: goal.color }]}>{pct.toFixed(0)}%</Text>
                </View>
                <View style={styles.progressBar}>
                  <View style={[styles.progressFill, { width: `${pct}%`, backgroundColor: goal.color }]} />
                </View>
              </View>
            );
          })
        )}
      </View>

      {/* Habits Preview */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Daily Habits</Text>
          <TouchableOpacity onPress={() => router.push('/habits')}>
            <Text style={styles.sectionLink}>See All</Text>
          </TouchableOpacity>
        </View>

        {habits.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyIcon}>💪</Text>
            <Text style={styles.emptyText}>No habits set yet</Text>
          </View>
        ) : (
          habits.slice(0, 3).map(habit => {
            const isDone = habit.completedDates?.includes(today);
            return (
              <View key={habit.id} style={styles.habitRow}>
                <Text style={styles.habitEmoji}>{habit.icon}</Text>
                <Text style={[styles.habitName, isDone && { textDecorationLine: 'line-through', opacity: 0.6 }]}>{habit.title}</Text>
                <View style={[styles.streakBadge, { backgroundColor: habit.color + '20' }]}>
                  <Text style={{ fontSize: 12, color: habit.color }}>🔥 {habit.streak}</Text>
                </View>
              </View>
            );
          })
        )}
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
  row: { flexDirection: 'row', gap: 12, paddingHorizontal: 20, marginBottom: 24 },
  card: {
    flex: 1, backgroundColor: Colors.dark.surface, borderRadius: 16, padding: 16,
    borderWidth: 1, borderColor: Colors.dark.border, position: 'relative',
  },
  iconBox: { width: 44, height: 44, borderRadius: 12, justifyContent: 'center', alignItems: 'center', marginBottom: 12 },
  cardIcon: { fontSize: 22 },
  cardTitle: { fontSize: 14, fontWeight: '700', color: Colors.dark.text },
  cardValue: { fontSize: 28, fontWeight: '800', color: Colors.dark.text, marginVertical: 6 },
  cardLabel: { fontSize: 12, color: Colors.dark.textSecondary },
  linkText: { fontSize: 12, fontWeight: '700', color: Colors.dark.primary, marginTop: 10 },
  section: { paddingHorizontal: 20, marginBottom: 24 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 },
  sectionTitle: { fontSize: 17, fontWeight: '700', color: Colors.dark.text },
  sectionLink: { fontSize: 13, fontWeight: '700', color: Colors.dark.primary },
  emptyCard: { backgroundColor: Colors.dark.surface, borderRadius: 16, padding: 24, alignItems: 'center', borderWidth: 1, borderColor: Colors.dark.border },
  emptyIcon: { fontSize: 32, marginBottom: 8 },
  emptyText: { fontSize: 14, fontWeight: '600', color: Colors.dark.textMuted },
  previewItem: { backgroundColor: Colors.dark.surface, borderRadius: 12, padding: 14, marginBottom: 8, borderWidth: 1, borderColor: Colors.dark.border },
  itemHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8 },
  itemEmoji: { fontSize: 18 },
  itemName: { flex: 1, fontSize: 14, fontWeight: '600', color: Colors.dark.text },
  itemPct: { fontSize: 14, fontWeight: '800' },
  progressBar: { height: 6, backgroundColor: Colors.dark.border, borderRadius: 3, overflow: 'hidden' },
  progressFill: { height: '100%', borderRadius: 3 },
  habitRow: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    backgroundColor: Colors.dark.surface, borderRadius: 12, padding: 14, marginBottom: 8,
    borderWidth: 1, borderColor: Colors.dark.border,
  },
  habitEmoji: { fontSize: 18 },
  habitName: { flex: 1, fontSize: 14, fontWeight: '600', color: Colors.dark.text },
  streakBadge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 },
});
