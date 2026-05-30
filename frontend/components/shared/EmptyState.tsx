import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Colors } from '../../constants/Colors';

interface Props {
  icon: string;
  title: string;
  subtitle?: string;
}

export default function EmptyState({ icon, title, subtitle }: Props) {
  return (
    <View style={styles.container}>
      <Text style={styles.icon}>{icon}</Text>
      <Text style={styles.title}>{title}</Text>
      {subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.dark.surface, borderRadius: 20,
    padding: 40, alignItems: 'center',
    borderWidth: 1, borderColor: Colors.dark.border,
    margin: 20,
  },
  icon: { fontSize: 48, marginBottom: 16 },
  title: { fontSize: 17, fontWeight: '700', color: Colors.dark.text, textAlign: 'center' },
  subtitle: { fontSize: 13, color: Colors.dark.textSecondary, textAlign: 'center', marginTop: 6, lineHeight: 20 },
});
