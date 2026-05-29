import React from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity } from 'react-native';
import { Colors } from '../../constants/Colors';

export default function GoalsScreen() {
  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <Text style={styles.title}>Goals & Habits 🎯</Text>
        <Text style={styles.subtitle}>Track what matters</Text>
      </View>
      <View style={styles.emptyState}>
        <Text style={styles.emptyIcon}>🚀</Text>
        <Text style={styles.emptyText}>Goals coming soon!</Text>
        <Text style={styles.emptySubtext}>Set financial goals and daily habits to track your progress</Text>
        <TouchableOpacity style={styles.addBtn}>
          <Text style={styles.addBtnText}>+ Add First Goal</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.dark.background },
  header: { paddingHorizontal: 20, paddingTop: 60, paddingBottom: 20 },
  title: { fontSize: 28, fontWeight: '800', color: Colors.dark.text },
  subtitle: { fontSize: 14, color: Colors.dark.textSecondary, marginTop: 4 },
  emptyState: {
    margin: 20, backgroundColor: Colors.dark.surface, borderRadius: 20,
    padding: 40, alignItems: 'center', borderWidth: 1, borderColor: Colors.dark.border,
  },
  emptyIcon: { fontSize: 56, marginBottom: 16 },
  emptyText: { fontSize: 18, fontWeight: '700', color: Colors.dark.text },
  emptySubtext: { fontSize: 13, color: Colors.dark.textSecondary, textAlign: 'center', marginTop: 8 },
  addBtn: {
    backgroundColor: Colors.dark.primary, borderRadius: 12,
    paddingHorizontal: 24, paddingVertical: 12, marginTop: 20,
  },
  addBtnText: { color: '#fff', fontWeight: '700', fontSize: 15 },
});
