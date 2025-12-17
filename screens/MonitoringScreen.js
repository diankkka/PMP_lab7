// ============================================
// ФАЙЛ 8: screens/MonitoringScreen.js (Головний екран)
// ============================================
import React, { useState, useEffect, useRef } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import SensorEmulator from '../services/SensorEmulator';
import DeviceController from '../services/DeviceController';
import SensorDAO from '../database/SensorDAO';
import SyncService from '../services/SyncService';

const MonitoringScreen = ({ user }) => {
  const [sensorData, setSensorData] = useState(null);
  const [isMonitoring, setIsMonitoring] = useState(false);
  const [recordCount, setRecordCount] = useState(0);
  const [syncStatus, setSyncStatus] = useState('offline');
  const [syncMessage, setSyncMessage] = useState('');
  
  const intervalRef = useRef(null);
  const MONITORING_INTERVAL = 5000; // 5 секунд

  useEffect(() => {
    loadInitialData();
    setupSyncListener();
    
    return () => {
      stopMonitoring();
    };
  }, []);

  const loadInitialData = async () => {
    const latest = await SensorDAO.getLatestReading();
    if (latest) {
      setSensorData({
        temperature: latest.temperature,
        humidity: latest.humidity,
        airQuality: latest.air_quality,
        doorOpen: latest.door_open === 1,
        timestamp: latest.timestamp
      });
    }
    
    const readings = await SensorDAO.getAllReadings();
    setRecordCount(readings.length);
  };

  const setupSyncListener = () => {
    SyncService.addSyncListener((status, message) => {
      setSyncStatus(status);
      setSyncMessage(message);
    });
  };

  const startMonitoring = () => {
    setIsMonitoring(true);
    
    // Одразу зчитуємо дані
    collectData();
    
    // Запускаємо інтервал
    intervalRef.current = setInterval(() => {
      collectData();
    }, MONITORING_INTERVAL);
  };

  const stopMonitoring = () => {
    setIsMonitoring(false);
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  };

  const collectData = async () => {
    // Генеруємо дані сенсорів
    const devices = DeviceController.getDevices();
    SensorEmulator.applyDeviceEffects(devices);
    const data = SensorEmulator.generateSensorData();
    
    setSensorData(data);
    
    // Автоматичне керування пристроями
    DeviceController.autoControl(data);
    
    // Зберігаємо в БД
    try {
      await SensorDAO.addReading(data, user?.uid);
      const readings = await SensorDAO.getAllReadings();
      setRecordCount(readings.length);
    } catch (error) {
      console.error('Помилка збереження:', error);
    }
  };

  const handleManualSync = async () => {
    if (!user) {
      Alert.alert('Помилка', 'Необхідна авторизація');
      return;
    }
    
    await SyncService.uploadData(user.uid);
  };

  const getStatusColor = (value, thresholds) => {
    if (value > thresholds.danger) return '#e74c3c';
    if (value > thresholds.warning) return '#f39c12';
    return '#27ae60';
  };

  const getSyncStatusIcon = () => {
    switch (syncStatus) {
      case 'uploading': return '⏳';
      case 'synced': return '✅';
      case 'error': return '❌';
      case 'offline': return '📡';
      default: return '⚪';
    }
  };

  return (
    <ScrollView style={monitorStyles.container}>
      {/* Статус синхронізації */}
      <View style={monitorStyles.syncCard}>
        <View style={monitorStyles.syncRow}>
          <Text style={monitorStyles.syncIcon}>{getSyncStatusIcon()}</Text>
          <View style={monitorStyles.syncInfo}>
            <Text style={monitorStyles.syncTitle}>Статус синхронізації</Text>
            <Text style={monitorStyles.syncMessage}>
              {syncMessage || 'Очікування...'}
            </Text>
          </View>
          <TouchableOpacity 
            style={monitorStyles.syncButton}
            onPress={handleManualSync}
          >
            <Text style={monitorStyles.syncButtonText}>🔄</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Поточні показники */}
      <View style={monitorStyles.card}>
        <Text style={monitorStyles.cardTitle}>📊 Поточні показники</Text>
        
        {sensorData ? (
          <>
            <View style={monitorStyles.sensorRow}>
              <Text style={monitorStyles.sensorLabel}>🌡️ Температура:</Text>
              <Text style={[
                monitorStyles.sensorValue,
                { color: getStatusColor(sensorData.temperature, { warning: 3, danger: 4 }) }
              ]}>
                {sensorData.temperature.toFixed(2)}°C
              </Text>
            </View>

            <View style={monitorStyles.sensorRow}>
              <Text style={monitorStyles.sensorLabel}>💧 Вологість:</Text>
              <Text style={[
                monitorStyles.sensorValue,
                { color: getStatusColor(sensorData.humidity, { warning: 70, danger: 75 }) }
              ]}>
                {sensorData.humidity.toFixed(1)}%
              </Text>
            </View>

            <View style={monitorStyles.sensorRow}>
              <Text style={monitorStyles.sensorLabel}>🌪️ Якість повітря:</Text>
              <Text style={[
                monitorStyles.sensorValue,
                { color: getStatusColor(sensorData.airQuality, { warning: 200, danger: 300 }) }
              ]}>
                {sensorData.airQuality.toFixed(1)} µg/m³
              </Text>
            </View>

            <View style={monitorStyles.sensorRow}>
              <Text style={monitorStyles.sensorLabel}>🚪 Двері:</Text>
              <Text style={[
                monitorStyles.sensorValue,
                { color: sensorData.doorOpen ? '#e74c3c' : '#27ae60' }
              ]}>
                {sensorData.doorOpen ? 'ВІДКРИТІ ⚠️' : 'Закриті ✓'}
              </Text>
            </View>
          </>
        ) : (
          <Text style={monitorStyles.noData}>Немає даних</Text>
        )}
      </View>

      {/* Керування моніторингом */}
      <TouchableOpacity
        style={[monitorStyles.button, isMonitoring ? monitorStyles.stopButton : monitorStyles.startButton]}
        onPress={isMonitoring ? stopMonitoring : startMonitoring}
      >
        <Text style={monitorStyles.buttonText}>
          {isMonitoring ? '⏸ Зупинити моніторинг' : '▶ Почати моніторинг'}
        </Text>
      </TouchableOpacity>

      {/* Статистика */}
      <View style={monitorStyles.card}>
        <Text style={monitorStyles.cardTitle}>📈 Статистика</Text>
        <Text style={monitorStyles.infoText}>• Записів у БД: {recordCount}</Text>
        <Text style={monitorStyles.infoText}>• Інтервал: {MONITORING_INTERVAL / 1000} сек</Text>
        <Text style={monitorStyles.infoText}>• Користувач: {user?.email || 'Гість'}</Text>
      </View>

      {/* Інформація про пороги */}
      <View style={monitorStyles.infoCard}>
        <Text style={monitorStyles.infoTitle}>⚙️ Автоматичні правила</Text>
        <Text style={monitorStyles.infoText}>🌡️ Температура {'>'} 4°C → Охолодження</Text>
        <Text style={monitorStyles.infoText}>💧 Вологість {'>'} 75% → Осушувач</Text>
        <Text style={monitorStyles.infoText}>🌪️ Забруднення {'>'} 300 µg/m³ → Фільтр</Text>
      </View>
    </ScrollView>
  );
};

const monitorStyles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    padding: 16,
  },
  syncCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    elevation: 2,
  },
  syncRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  syncIcon: {
    fontSize: 32,
    marginRight: 12,
  },
  syncInfo: {
    flex: 1,
  },
  syncTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  syncMessage: {
    fontSize: 12,
    color: '#666',
    marginTop: 2,
  },
  syncButton: {
    backgroundColor: '#3498db',
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  syncButtonText: {
    fontSize: 24,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    elevation: 2,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  sensorRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  sensorLabel: {
    fontSize: 16,
    color: '#333',
  },
  sensorValue: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  noData: {
    textAlign: 'center',
    color: '#999',
    padding: 20,
  },
  button: {
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginBottom: 16,
    elevation: 2,
  },
  startButton: {
    backgroundColor: '#27ae60',
  },
  stopButton: {
    backgroundColor: '#e74c3c',
  },
  buttonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  infoCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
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

export default MonitoringScreen;