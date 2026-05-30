import { Stack, Redirect } from 'expo-router';
import { AuthProvider } from '../context/AuthContext';
import { TransactionProvider } from '../context/TransactionContext';
import { StatusBar } from 'expo-status-bar';
import { useAuth } from '../context/AuthContext';

function AppProviders({ children }: { children: React.ReactNode }) {
  return (
    <TransactionProvider>
      {children}
    </TransactionProvider>
  );
}

export default function RootLayout() {
  return (
    <AuthProvider>
      <StatusBar style="light" />
      <AppProviders>
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Screen name="(auth)" />
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="expense" />
          <Stack.Screen name="budget" />
          <Stack.Screen name="goals" />
          <Stack.Screen name="habits" />
          <Stack.Screen name="bills" />
          <Stack.Screen name="passwords" />
          <Stack.Screen name="notes" />
          <Stack.Screen name="tasks" />
          <Stack.Screen name="vault" />
        </Stack>
      </AppProviders>
    </AuthProvider>
  );
}
