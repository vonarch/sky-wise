import React from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, Switch, Alert } from 'react-native';
import { useAuth } from '../../context/AuthContext';
import { Colors } from '../../constants/Colors';

export default function SettingsScreen() {
  const { user, logout } = useAuth();
  const [darkMode, setDarkMode] = React.useState(true);
  const [biometric, setBiometric] = React.useState(false);
  const [notifications, setNotifications] = React.useState(true);

  const handleLogout = () => {
    Alert.alert('Sign Out', 'Are you sure you want to sign out?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Sign Out', style: 'destructive', onPress: logout },
    ]);
  };

  const sections = [
    {
      title: 'Account',
      items: [
        { label: 'Edit Profile', icon: '👤', onPress: () => {} },
        { label: 'Change Password', icon: '🔑', onPress: () => {} },
      ],
    },
    {
      title: 'Preferences',
      items: [
        { label: 'Dark Mode', icon: '🌙', toggle: true, value: darkMode, onChange: setDarkMode },
        { label: 'Notifications', icon: '🔔', toggle: true, value: notifications, onChange: setNotifications },
        { label: 'Biometric Lock', icon: '🪪', toggle: true, value: biometric, onChange: setBiometric },
      ],
    },
    {
      title: 'Data',
      items: [
        { label: 'Export to CSV', icon: '📤', onPress: () => Alert.alert('Coming Soon', 'CSV export will be available soon.') },
        { label: 'Cloud Backup', icon: '☁️', onPress: () => Alert.alert('Coming Soon', 'Cloud backup will be available soon.') },
      ],
    },
  ];

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <Text style={styles.title}>Settings ⚙️</Text>
      </View>

      {/* Profile Card */}
      <View style={styles.profileCard}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{user?.name?.[0]?.toUpperCase() ?? 'U'}</Text>
        </View>
        <View>
          <Text style={styles.userName}>{user?.name ?? 'User'}</Text>
          <Text style={styles.userEmail}>{user?.email ?? ''}</Text>
        </View>
      </View>

      {sections.map((section) => (
        <View key={section.title} style={styles.section}>
          <Text style={styles.sectionTitle}>{section.title}</Text>
          {section.items.map((item: any) => (
            <TouchableOpacity key={item.label} style={styles.row} onPress={item.onPress} activeOpacity={item.toggle ? 1 : 0.7}>
              <View style={styles.rowLeft}>
                <Text style={styles.rowIcon}>{item.icon}</Text>
                <Text style={styles.rowLabel}>{item.label}</Text>
              </View>
              {item.toggle ? (
                <Switch
                  value={item.value}
                  onValueChange={item.onChange}
                  trackColor={{ false: Colors.dark.border, true: Colors.dark.primary }}
                  thumbColor="#fff"
                />
              ) : (
                <Text style={styles.chevron}>›</Text>
              )}
            </TouchableOpacity>
          ))}
        </View>
      ))}

      <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
        <Text style={styles.logoutText}>Sign Out</Text>
      </TouchableOpacity>

      <Text style={styles.version}>Sky Wise v1.0.0</Text>
      <View style={{ height: 32 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.dark.background },
  header: { paddingHorizontal: 20, paddingTop: 60, paddingBottom: 10 },
  title: { fontSize: 28, fontWeight: '800', color: Colors.dark.text },
  profileCard: {
    flexDirection: 'row', alignItems: 'center', gap: 14,
    margin: 20, backgroundColor: Colors.dark.surface,
    borderRadius: 16, padding: 16,
    borderWidth: 1, borderColor: Colors.dark.border,
  },
  avatar: {
    width: 52, height: 52, borderRadius: 26,
    backgroundColor: Colors.dark.primary,
    justifyContent: 'center', alignItems: 'center',
  },
  avatarText: { color: '#fff', fontWeight: '800', fontSize: 22 },
  userName: { fontSize: 17, fontWeight: '700', color: Colors.dark.text },
  userEmail: { fontSize: 13, color: Colors.dark.textSecondary },
  section: { paddingHorizontal: 20, marginBottom: 20 },
  sectionTitle: { fontSize: 12, fontWeight: '700', color: Colors.dark.textMuted, textTransform: 'uppercase', letterSpacing: 1, marginBottom: 8 },
  row: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    backgroundColor: Colors.dark.surface, borderRadius: 12, padding: 14, marginBottom: 6,
    borderWidth: 1, borderColor: Colors.dark.border,
  },
  rowLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  rowIcon: { fontSize: 20 },
  rowLabel: { fontSize: 15, fontWeight: '600', color: Colors.dark.text },
  chevron: { fontSize: 22, color: Colors.dark.textMuted },
  logoutBtn: {
    marginHorizontal: 20, backgroundColor: Colors.dark.danger + '20',
    borderRadius: 12, padding: 15, alignItems: 'center',
    borderWidth: 1, borderColor: Colors.dark.danger + '40',
  },
  logoutText: { color: Colors.dark.danger, fontWeight: '700', fontSize: 15 },
  version: { textAlign: 'center', color: Colors.dark.textMuted, fontSize: 12, marginTop: 16 },
});
