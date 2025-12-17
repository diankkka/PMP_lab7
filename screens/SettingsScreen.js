// ============================================
// ФАЙЛ 11: screens/SettingsScreen.js
// ============================================
import React, { useState } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, TextInput, Alert } from 'react-native';
import { signOut } from 'firebase/auth';
import { auth } from '../config/firebase';
import DeviceController from '../services/DeviceController';
import SensorDAO from '../database/SensorDAO';

const SettingsScreen = ({ user, onLogout }) => {
  const [rules, setRules] = useState(DeviceController.getRules());
  const [tempThreshold, setTempThreshold] = useState(rules.temperatureThreshold.toString());
  const [humidityThreshold, setHumidityThreshold] = useState(rules.humidityThreshold.toString());
  const [airQualityThreshold, setAirQualityThreshold] = useState(rules.airQualityThreshold.toString());

  const handleUpdateRules = () => {
    const newRules = {
      temperatureThreshold: parseFloat(tempThreshold),
      humidityThreshold: parseFloat(humidityThreshold),
      airQualityThreshold: parseFloat(airQualityThreshold),
    };

    if (isNaN(newRules.temperatureThreshold) || 
        isNaN(newRules.humidityThreshold) || 
        isNaN(newRules.airQualityThreshold)) {
      Alert.alert('Помилка', 'Введіть коректні числові значення');
      return;
    }

    DeviceController.updateRules(newRules);
    setRules(newRules);
    Alert.alert('Успіх', 'Правила оновлено');
  };

  const handleClearData = () => {
    Alert.alert(
      'Очистити дані',
      'Видалити всі записи з локальної БД?',
      [
        { text: 'Скасувати', style: 'cancel' },
        {
          text: 'Видалити',
          style: 'destructive',
          onPress: async () => {
            const deleted = await SensorDAO.deleteAllReadings();
            Alert.alert('Успіх', `Видалено ${deleted} записів`);
          },
        },
      ]
    );
  };

  const handleLogout = () => {
    Alert.alert(
      'Вихід',
      'Ви впевнені, що хочете вийти?',
      [
        { text: 'Скасувати', style: 'cancel' },
        {
          text: 'Вийти',
          style: 'destructive',
          onPress: async () => {
            try {
              await signOut(auth);
              onLogout();
            } catch (error) {
              Alert.alert('Помилка', 'Не вдалося вийти');
            }
          },
        },
      ]
    );
  };

  return (
    <ScrollView style={settingsStyles.container}>
      {/* Користувач */}
      <View style={settingsStyles.section}>
        <Text style={settingsStyles.sectionTitle}>👤 Користувач</Text>
        <Text style={settingsStyles.email}>{user?.email}</Text>
      </View>

      {/* Правила автоматики */}
      <View style={settingsStyles.section}>
        <Text style={settingsStyles.sectionTitle}>⚙️ Налаштування правил</Text>
        <Text style={settingsStyles.description}>
          Встановіть межі для автоматичного керування пристроями
        </Text>

        <View style={settingsStyles.inputGroup}>
          <Text style={settingsStyles.inputLabel}>🌡️ Температура (°C):</Text>
          <TextInput
            style={settingsStyles.input}
            value={tempThreshold}
            onChangeText={setTempThreshold}
            keyboardType="numeric"
            placeholder="4.0"
          />
          <Text style={settingsStyles.inputHint}>
            Якщо T {'>'} {tempThreshold}°C → увімкнути охолодження
          </Text>
        </View>

        <View style={settingsStyles.inputGroup}>
          <Text style={settingsStyles.inputLabel}>💧 Вологість (%):</Text>
          <TextInput
            style={settingsStyles.input}
            value={humidityThreshold}
            onChangeText={setHumidityThreshold}
            keyboardType="numeric"
            placeholder="75"
          />
          <Text style={settingsStyles.inputHint}>
            Якщо RH {'>'} {humidityThreshold}% → увімкнути осушувач
          </Text>
        </View>

        <View style={settingsStyles.inputGroup}>
          <Text style={settingsStyles.inputLabel}>🌪️ Забруднення (µg/m³):</Text>
          <TextInput
            style={settingsStyles.input}
            value={airQualityThreshold}
            onChangeText={setAirQualityThreshold}
            keyboardType="numeric"
            placeholder="300"
          />
          <Text style={settingsStyles.inputHint}>
            Якщо {'>'} {airQualityThreshold} µg/m³ → увімкнути фільтр
          </Text>
        </View>

        <TouchableOpacity style={settingsStyles.saveButton} onPress={handleUpdateRules}>
          <Text style={settingsStyles.saveButtonText}>💾 Зберегти правила</Text>
        </TouchableOpacity>
      </View>

      {/* Дані */}
      <View style={settingsStyles.section}>
        <Text style={settingsStyles.sectionTitle}>🗑️ Керування даними</Text>
        
        <TouchableOpacity style={settingsStyles.dangerButton} onPress={handleClearData}>
          <Text style={settingsStyles.dangerButtonText}>Очистити локальну БД</Text>
        </TouchableOpacity>
      </View>

      {/* Вихід */}
      <TouchableOpacity style={settingsStyles.logoutButton} onPress={handleLogout}>
        <Text style={settingsStyles.logoutText}>🚪 Вийти з акаунту</Text>
      </TouchableOpacity>

      {/* Інформація */}
      <View style={settingsStyles.infoCard}>
        <Text style={settingsStyles.infoTitle}>ℹ️ Про систему</Text>
        <Text style={settingsStyles.infoText}>• Автоматичний моніторинг температури</Text>
        <Text style={settingsStyles.infoText}>• Керування холодильним обладнанням</Text>
        <Text style={settingsStyles.infoText}>• Синхронізація з хмарою</Text>
        <Text style={settingsStyles.infoText}>• Робота в офлайн-режимі</Text>
      </View>
    </ScrollView>
  );
};

const settingsStyles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    padding: 16,
  },
  section: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    elevation: 2,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  description: {
    fontSize: 14,
    color: '#666',
    marginBottom: 16,
  },
  email: {
    fontSize: 16,
    color: '#333',
  },
  inputGroup: {
    marginBottom: 16,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  inputHint: {
    fontSize: 12,
    color: '#999',
    marginTop: 4,
  },
  saveButton: {
    backgroundColor: '#27ae60',
    borderRadius: 8,
    padding: 14,
    alignItems: 'center',
    marginTop: 8,
  },
  saveButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  dangerButton: {
    backgroundColor: '#e74c3c',
    borderRadius: 8,
    padding: 14,
    alignItems: 'center',
  },
  dangerButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  logoutButton: {
    backgroundColor: '#e74c3c',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginBottom: 16,
    elevation: 2,
  },
  logoutText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  infoCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 24,
    elevation: 2,
  },
  infoTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  infoText: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
});

export default SettingsScreen;