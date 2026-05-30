import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { Colors } from '../../constants/Colors';

interface Props {
  title: string;
  subtitle?: string;
  rightAction?: { label: string; onPress: () => void };
  showBack?: boolean;
}

export default function ScreenHeader({ title, subtitle, rightAction, showBack = true }: Props) {
  const router = useRouter();
  return (
    <View style={styles.container}>
      <View style={styles.left}>
        {showBack && (
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
            <Text style={styles.backIcon}>‹</Text>
          </TouchableOpacity>
        )}
        <View>
          <Text style={styles.title}>{title}</Text>
          {subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
        </View>
      </View>
      {rightAction && (
        <TouchableOpacity onPress={rightAction.onPress} style={styles.rightBtn}>
          <Text style={styles.rightLabel}>{rightAction.label}</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 20, paddingTop: 56, paddingBottom: 16,
    backgroundColor: Colors.dark.background,
  },
  left: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  backBtn: {
    width: 36, height: 36, borderRadius: 10,
    backgroundColor: Colors.dark.surface,
    justifyContent: 'center', alignItems: 'center',
    borderWidth: 1, borderColor: Colors.dark.border,
  },
  backIcon: { fontSize: 24, color: Colors.dark.text, marginTop: -2 },
  title: { fontSize: 20, fontWeight: '800', color: Colors.dark.text },
  subtitle: { fontSize: 12, color: Colors.dark.textSecondary },
  rightBtn: {
    backgroundColor: Colors.dark.primary,
    borderRadius: 10, paddingHorizontal: 14, paddingVertical: 8,
  },
  rightLabel: { color: '#fff', fontWeight: '700', fontSize: 14 },
});
