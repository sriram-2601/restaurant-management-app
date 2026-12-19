import React, { useEffect, useState } from 'react';
import {
  Alert,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import * as Linking from 'expo-linking';
import * as WebBrowser from 'expo-web-browser';
import { api, API_BASE_URL } from '../config/api';
import { useAuth } from '../context/AuthContext';

WebBrowser.maybeCompleteAuthSession();

export default function LoginScreen() {
  const { user, login, register, saveSession, logout } = useAuth();
  const [isLogin, setIsLogin] = useState(true);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [googleConfigured, setGoogleConfigured] = useState(false);

  useEffect(() => {
    api
      .get('/api/auth/google/status')
      .then((res) => setGoogleConfigured(Boolean(res.data?.configured)))
      .catch(() => setGoogleConfigured(false));
  }, []);

  const handleSubmit = async () => {
    try {
      if (isLogin) {
        await login(email.trim(), password);
        Alert.alert('Welcome', 'Signed in successfully.');
      } else {
        await register(name.trim(), email.trim(), password);
        Alert.alert('Registered', 'Account created. Please sign in.');
        setIsLogin(true);
      }
    } catch (err) {
      Alert.alert(
        'Auth Error',
        err.response?.data?.message || 'Authentication failed.'
      );
    }
  };

  const handleGoogleLogin = async () => {
    if (!googleConfigured) {
      Alert.alert(
        'Google OAuth Not Configured',
        'Set GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET in backend/.env to enable Google login.'
      );
      return;
    }

    const redirectUri = Linking.createURL('auth-callback');
    const authUrl = `${API_BASE_URL}/api/auth/google?redirectUri=${encodeURIComponent(redirectUri)}`;
    const result = await WebBrowser.openAuthSessionAsync(authUrl, redirectUri);

    if (result.type === 'success' && result.url) {
      const parsed = Linking.parse(result.url);
      const token = parsed.queryParams?.token;
      if (token) {
        await saveSession(String(token), {
          name: String(parsed.queryParams?.name || ''),
          email: String(parsed.queryParams?.email || ''),
          role: String(parsed.queryParams?.role || 'customer'),
        });
      } else {
        Alert.alert('Google Login Failed', 'No token returned.');
      }
    }
  };

  if (user) {
    return (
      <View style={styles.container}>
        <View style={styles.card}>
          <Text style={styles.title}>Signed in as {user.name || user.email}</Text>
          <Text style={styles.subtitle}>Role: {user.role}</Text>
          <TouchableOpacity onPress={logout} style={styles.logoutBtn}>
            <Text style={styles.btnText}>Logout</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.card}>
        <Text style={styles.title}>{isLogin ? 'Login' : 'Register'}</Text>

        {!isLogin && (
          <TextInput
            placeholder="Name"
            value={name}
            onChangeText={setName}
            style={styles.input}
          />
        )}
        <TextInput
          placeholder="Email"
          autoCapitalize="none"
          keyboardType="email-address"
          value={email}
          onChangeText={setEmail}
          style={styles.input}
        />
        <TextInput
          placeholder="Password"
          secureTextEntry
          value={password}
          onChangeText={setPassword}
          style={styles.input}
        />

        <TouchableOpacity onPress={handleSubmit} style={styles.primaryBtn}>
          <Text style={styles.btnText}>{isLogin ? 'Login' : 'Register'}</Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={handleGoogleLogin} style={styles.googleBtn}>
          <Text style={styles.googleBtnText}>Login with Google</Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={() => setIsLogin(!isLogin)} style={styles.switchBtn}>
          <Text style={styles.switchText}>
            {isLogin ? "Don't have an account? Register" : 'Already have an account? Login'}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', padding: 16, backgroundColor: '#f5f6fa' },
  card: { backgroundColor: '#fff', borderRadius: 12, padding: 20, elevation: 3 },
  title: { fontSize: 22, fontWeight: '700', marginBottom: 16, textAlign: 'center', color: '#0f172a' },
  subtitle: { textAlign: 'center', color: '#64748b', marginBottom: 16 },
  input: {
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
  },
  primaryBtn: {
    backgroundColor: '#1976d2',
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: 'center',
    marginBottom: 10,
  },
  googleBtn: {
    borderWidth: 1,
    borderColor: '#9c27b0',
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: 'center',
    marginBottom: 12,
  },
  googleBtnText: { color: '#9c27b0', fontWeight: '700' },
  logoutBtn: {
    backgroundColor: '#dc2626',
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: 'center',
  },
  btnText: { color: '#fff', fontWeight: '700' },
  switchBtn: { alignItems: 'center', paddingVertical: 6 },
  switchText: { color: '#1976d2', fontWeight: '600' },
});
