import React, { useEffect, useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, Switch,
  StyleSheet, Alert,
} from 'react-native';
import { useDispatch } from 'react-redux';
import AsyncStorage from '@react-native-async-storage/async-storage';
import StorageKey from '../constants/StorageKey';
import { auth, db } from '../services/firebase';
import { loginSuccess, setRememberMe } from '../actions/authActions';
import Colors from '../constants/Colors';

const LoginScreen = () => {
  const dispatch = useDispatch();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMeLocal] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(StorageKey.KEY_REMEMBER_ME).then((value) => {
      const enabled = value === 'true';
      setRememberMeLocal(enabled);
      dispatch(setRememberMe(enabled));
    });
  }, [dispatch]);

  const handleLogin = async () => {
    if (submitting) return;
    setSubmitting(true);
    setErrorMessage('');
    setSuccessMessage('');
    try {
      const result = await auth.signInWithEmailAndPassword(email, password);
      const userDoc = await db.collection('users').doc(result.user.uid).get();
      const userData = { uid: result.user.uid, email: result.user.email, ...userDoc.data() };
      dispatch(loginSuccess(userData));

      setSuccessMessage('Login successful!');
    } catch (err) {
      setErrorMessage(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleRememberMe = (value) => {
    setRememberMeLocal(value);
    dispatch(setRememberMe(value));
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Employee Attendance</Text>

      <TextInput
        style={styles.input}
        placeholder="Email"
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        autoCapitalize="none"
      />

      <TextInput
        style={styles.input}
        placeholder="Password"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
      />

      <View style={styles.rememberRow}>
        <Text style={styles.rememberLabel}>Remember me</Text>
        <Switch value={rememberMe} onValueChange={handleRememberMe} />
      </View>

      {!!errorMessage && <Text style={styles.error}>{errorMessage}</Text>}
      {!!successMessage && <Text style={styles.success}>{successMessage}</Text>}

      <TouchableOpacity
        style={[styles.button, submitting && styles.buttonDisabled]}
        onPress={handleLogin}
        disabled={submitting}
      >
        <Text style={styles.buttonText}>{submitting ? 'Logging in...' : 'Login'}</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', padding: 24, backgroundColor: 'white' },
  title: { fontSize: 24, fontWeight: 'bold', color: Colors.primary, marginBottom: 32, textAlign: 'center' },
  input: { borderWidth: 1, borderColor: Colors.greyLight, borderRadius: 8, padding: 12, marginBottom: 16, fontSize: 16 },
  rememberRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 },
  rememberLabel: { fontSize: 16, color: Colors.greyDark },
  error: { color: Colors.error, marginBottom: 12, textAlign: 'center' },
  success: { color: 'green', marginBottom: 12, textAlign: 'center' },
  button: { backgroundColor: Colors.primary, borderRadius: 8, padding: 14, alignItems: 'center' },
  buttonDisabled: { backgroundColor: Colors.greyLight },
  buttonText: { color: 'white', fontSize: 16, fontWeight: 'bold' },
});

export default LoginScreen;
