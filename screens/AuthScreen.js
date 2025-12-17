// ============================================
// ФАЙЛ 7: screens/AuthScreen.js
// ============================================
import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, KeyboardAvoidingView, Platform } from 'react-native';
import { createUserWithEmailAndPassword, signInWithEmailAndPassword } from 'firebase/auth';
import { auth } from '../config/firebase';

const AuthScreen = ({ onAuthSuccess }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLogin, setIsLogin] = useState(true);
  const [loading, setLoading] = useState(false);

  const handleAuth = async () => {
    if (!email || !password) {
      Alert.alert('Помилка', 'Заповніть всі поля');
      return;
    }

    setLoading(true);
    try {
      let userCredential;
      if (isLogin) {
        userCredential = await signInWithEmailAndPassword(auth, email, password);
        Alert.alert('Успіх', 'Ви успішно увійшли!');
      } else {
        userCredential = await createUserWithEmailAndPassword(auth, email, password);
        Alert.alert('Успіх', 'Акаунт створено!');
      }
      
      onAuthSuccess(userCredential.user);
    } catch (error) {
      console.error('Помилка авторизації:', error);
      let message = 'Невідома помилка';
      
      if (error.code === 'auth/email-already-in-use') {
        message = 'Ця email адреса вже використовується';
      } else if (error.code === 'auth/invalid-email') {
        message = 'Невірний формат email';
      } else if (error.code === 'auth/weak-password') {
        message = 'Пароль занадто слабкий (мінімум 6 символів)';
      } else if (error.code === 'auth/user-not-found') {
        message = 'Користувача не знайдено';
      } else if (error.code === 'auth/wrong-password') {
        message = 'Невірний пароль';
      }
      
      Alert.alert('Помилка', message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView 
      style={authStyles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <View style={authStyles.content}>
        <Text style={authStyles.logo}>❄️</Text>
        <Text style={authStyles.title}>Холодильний склад</Text>
        <Text style={authStyles.subtitle}>
          {isLogin ? 'Вхід в систему' : 'Реєстрація'}
        </Text>

        <TextInput
          style={authStyles.input}
          placeholder="Email"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
          editable={!loading}
        />

        <TextInput
          style={authStyles.input}
          placeholder="Пароль"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          autoCapitalize="none"
          editable={!loading}
        />

        <TouchableOpacity
          style={[authStyles.button, loading && authStyles.buttonDisabled]}
          onPress={handleAuth}
          disabled={loading}
        >
          <Text style={authStyles.buttonText}>
            {loading ? 'Завантаження...' : (isLogin ? 'Увійти' : 'Зареєструватися')}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={authStyles.switchButton}
          onPress={() => setIsLogin(!isLogin)}
          disabled={loading}
        >
          <Text style={authStyles.switchText}>
            {isLogin ? 'Немає акаунту? Зареєструватися' : 'Вже є акаунт? Увійти'}
          </Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
};

const authStyles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    padding: 24,
  },
  logo: {
    fontSize: 80,
    textAlign: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    textAlign: 'center',
    color: '#3498db',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 18,
    textAlign: 'center',
    color: '#666',
    marginBottom: 32,
  },
  input: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  button: {
    backgroundColor: '#3498db',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginTop: 8,
  },
  buttonDisabled: {
    backgroundColor: '#95a5a6',
  },
  buttonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  switchButton: {
    marginTop: 24,
    alignItems: 'center',
  },
  switchText: {
    color: '#3498db',
    fontSize: 16,
  },
});

export default AuthScreen;
