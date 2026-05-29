import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  KeyboardAvoidingView, Platform, ScrollView, Alert, ActivityIndicator,
} from 'react-native';
import { Link } from 'expo-router';
import { useAuth } from '../../context/AuthContext';
import { Colors } from '../../constants/Colors';

export default function RegisterScreen() {
  const { register } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleRegister = async () => {
    if (!name || !email || !password || !confirmPassword) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }
    if (password !== confirmPassword) {
      Alert.alert('Error', 'Passwords do not match');
      return;
    }
    if (password.length < 6) {
      Alert.alert('Error', 'Password must be at least 6 characters');
      return;
    }
    setLoading(true);
    try {
      await register(name.trim(), email.trim().toLowerCase(), password);
    } catch (err: any) {
      Alert.alert('Registration Failed', err.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <View style={styles.header}>
          <View style={styles.logoCircle}>
            <Text style={styles.logoText}>SW</Text>
          </View>
          <Text style={styles.appName}>Sky Wise</Text>
          <Text style={styles.tagline}>Your all-in-one life manager</Text>
        </View>

        <View style={styles.form}>
          <Text style={styles.title}>Create account ✨</Text>
          <Text style={styles.subtitle}>Join Sky Wise today</Text>

          {[
            { label: 'Full Name', value: name, set: setName, placeholder: 'John Doe', type: 'default' },
            { label: 'Email', value: email, set: setEmail, placeholder: 'you@example.com', type: 'email-address' },
            { label: 'Password', value: password, set: setPassword, placeholder: '••••••••', type: 'default', secure: true },
            { label: 'Confirm Password', value: confirmPassword, set: setConfirmPassword, placeholder: '••••••••', type: 'default', secure: true },
          ].map(({ label, value, set, placeholder, type, secure }) => (
            <View style={styles.inputGroup} key={label}>
              <Text style={styles.label}>{label}</Text>
              <TextInput
                style={styles.input}
                placeholder={placeholder}
                placeholderTextColor={Colors.dark.textMuted}
                value={value}
                onChangeText={set}
                keyboardType={type as any}
                autoCapitalize={type === 'email-address' ? 'none' : 'words'}
                secureTextEntry={secure}
              />
            </View>
          ))}

          <TouchableOpacity style={styles.btn} onPress={handleRegister} disabled={loading}>
            {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.btnText}>Create Account</Text>}
          </TouchableOpacity>

          <View style={styles.footer}>
            <Text style={styles.footerText}>Already have an account? </Text>
            <Link href="/(auth)/login" asChild>
              <TouchableOpacity>
                <Text style={styles.linkText}>Sign In</Text>
              </TouchableOpacity>
            </Link>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.dark.background },
  scroll: { flexGrow: 1, justifyContent: 'center', padding: 24 },
  header: { alignItems: 'center', marginBottom: 32 },
  logoCircle: {
    width: 72, height: 72, borderRadius: 36,
    backgroundColor: Colors.dark.primary,
    justifyContent: 'center', alignItems: 'center', marginBottom: 12,
  },
  logoText: { fontSize: 28, fontWeight: '800', color: '#fff' },
  appName: { fontSize: 28, fontWeight: '800', color: Colors.dark.text, letterSpacing: 1 },
  tagline: { fontSize: 14, color: Colors.dark.textSecondary, marginTop: 4 },
  form: {
    backgroundColor: Colors.dark.surface,
    borderRadius: 24, padding: 24,
    borderWidth: 1, borderColor: Colors.dark.border,
  },
  title: { fontSize: 22, fontWeight: '700', color: Colors.dark.text, marginBottom: 4 },
  subtitle: { fontSize: 14, color: Colors.dark.textSecondary, marginBottom: 24 },
  inputGroup: { marginBottom: 14 },
  label: { fontSize: 13, fontWeight: '600', color: Colors.dark.textSecondary, marginBottom: 8 },
  input: {
    backgroundColor: Colors.dark.background,
    borderRadius: 12, padding: 14,
    fontSize: 15, color: Colors.dark.text,
    borderWidth: 1, borderColor: Colors.dark.border,
  },
  btn: {
    backgroundColor: Colors.dark.primary,
    borderRadius: 14, padding: 16,
    alignItems: 'center', marginTop: 8,
  },
  btnText: { color: '#fff', fontWeight: '700', fontSize: 16 },
  footer: { flexDirection: 'row', justifyContent: 'center', marginTop: 20 },
  footerText: { color: Colors.dark.textSecondary, fontSize: 14 },
  linkText: { color: Colors.dark.primary, fontWeight: '700', fontSize: 14 },
});
