// ============================================
// ФАЙЛ 10: screens/DevicesScreen.js
// ============================================
import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, Switch, Alert } from 'react-native';
import DeviceController from '../services/DeviceController';
import SensorDAO from '../database/SensorDAO';

const DevicesScreen = () => {
  const [devices, setDevices] = useState(DeviceController.getDevices());
  const [autoMode, setAutoMode] = useState(true);
  const [deviceLogs, setDeviceLogs] = useState([]);

  useEffect(() => {
    loadDeviceLogs();
    
    const interval = setInterval(() => {
      setDevices(DeviceController.getDevices());
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  const loadDeviceLogs = async () => {
    const logs = await SensorDAO.getDeviceLogs(20);
    setDeviceLogs(logs);
  };

  const handleToggleDevice = async (deviceKey) => {
    if (autoMode) {
      Alert.alert(
        'Автоматичний режим',
        'Вимкніть автоматичний режим для ручного керування',
        [{ text: 'OK' }]
      );
      return;
    }

    DeviceController.toggleDevice(deviceKey);
    setDevices(DeviceController.getDevices());

    const device = devices[deviceKey];
    await SensorDAO.addDeviceLog(
      device.name,
      device.enabled ? 'OFF' : 'ON',
      null,
      'Ручне керування'
    );
    
    loadDeviceLogs();
  };

  const handleCoolingPowerChange = async (power) => {
    if (autoMode) {
      Alert.alert('Автоматичний режим', 'Вимкніть автоматичний режим');
      return;
    }

    DeviceController.setCoolingPower(power);
    setDevices(DeviceController.getDevices());
    
    await SensorDAO.addDeviceLog(
      'Холодильна установка',
      'POWER_CHANGE',
      power.toString(),
      'Ручна зміна потужності'
    );
    
    loadDeviceLogs();
  };

  const handleFilterModeChange = async (mode) => {
    if (autoMode) {
      Alert.alert('Автоматичний режим', 'Вимкніть автоматичний режим');
      return;
    }

    DeviceController.setFilterMode(mode);
    setDevices(DeviceController.getDevices());
    
    await SensorDAO.addDeviceLog(
      'Система фільтрації',
      'MODE_CHANGE',
      mode.toString(),
      'Ручна зміна режиму'
    );
    
    loadDeviceLogs();
  };

  const handleAutoModeToggle = (value) => {
    setAutoMode(value);
    DeviceController.setAutoMode(value);
  };

  return (
    <ScrollView style={deviceStyles.container}>
      {/* Автоматичний режим */}
      <View style={deviceStyles.card}>
        <View style={deviceStyles.autoModeRow}>
          <View>
            <Text style={deviceStyles.cardTitle}>🤖 Автоматичний режим</Text>
            <Text style={deviceStyles.autoModeDesc}>
              Система керує пристроями автоматично
            </Text>
          </View>
          <Switch
            value={autoMode}
            onValueChange={handleAutoModeToggle}
            trackColor={{ false: '#ddd', true: '#27ae60' }}
            thumbColor={autoMode ? '#fff' : '#f4f3f4'}
          />
        </View>
      </View>

      {/* Холодильна установка */}
      <View style={deviceStyles.card}>
        <View style={deviceStyles.deviceHeader}>
          <Text style={deviceStyles.deviceIcon}>{devices.coolingUnit.icon}</Text>
          <View style={deviceStyles.deviceInfo}>
            <Text style={deviceStyles.deviceName}>{devices.coolingUnit.name}</Text>
            <Text style={[
              deviceStyles.deviceStatus,
              devices.coolingUnit.enabled ? deviceStyles.statusOn : deviceStyles.statusOff
            ]}>
              {devices.coolingUnit.enabled ? '● Увімкнено' : '○ Вимкнено'}
            </Text>
          </View>
          <Switch
            value={devices.coolingUnit.enabled}
            onValueChange={() => handleToggleDevice('coolingUnit')}
            disabled={autoMode}
            trackColor={{ false: '#ddd', true: '#3498db' }}
          />
        </View>

        <View style={deviceStyles.controlRow}>
          <Text style={deviceStyles.controlLabel}>Потужність:</Text>
          <View style={deviceStyles.powerButtons}>
            {[1, 2, 3].map((power) => (
              <TouchableOpacity
                key={power}
                style={[
                  deviceStyles.powerButton,
                  devices.coolingUnit.power === power && deviceStyles.powerButtonActive,
                  autoMode && deviceStyles.powerButtonDisabled
                ]}
                onPress={() => handleCoolingPowerChange(power)}
                disabled={autoMode}
              >
                <Text style={[
                  deviceStyles.powerButtonText,
                  devices.coolingUnit.power === power && deviceStyles.powerButtonTextActive
                ]}>
                  {power}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </View>

      {/* Осушувач */}
      <View style={deviceStyles.card}>
        <View style={deviceStyles.deviceHeader}>
          <Text style={deviceStyles.deviceIcon}>{devices.dehumidifier.icon}</Text>
          <View style={deviceStyles.deviceInfo}>
            <Text style={deviceStyles.deviceName}>{devices.dehumidifier.name}</Text>
            <Text style={[
              deviceStyles.deviceStatus,
              devices.dehumidifier.enabled ? deviceStyles.statusOn : deviceStyles.statusOff
            ]}>
              {devices.dehumidifier.enabled ? '● Увімкнено' : '○ Вимкнено'}
            </Text>
          </View>
          <Switch
            value={devices.dehumidifier.enabled}
            onValueChange={() => handleToggleDevice('dehumidifier')}
            disabled={autoMode}
            trackColor={{ false: '#ddd', true: '#3498db' }}
          />
        </View>
      </View>

      {/* Система фільтрації */}
      <View style={deviceStyles.card}>
        <View style={deviceStyles.deviceHeader}>
          <Text style={deviceStyles.deviceIcon}>{devices.airFilter.icon}</Text>
          <View style={deviceStyles.deviceInfo}>
            <Text style={deviceStyles.deviceName}>{devices.airFilter.name}</Text>
            <Text style={[
              deviceStyles.deviceStatus,
              devices.airFilter.enabled ? deviceStyles.statusOn : deviceStyles.statusOff
            ]}>
              {devices.airFilter.enabled ? '● Увімкнено' : '○ Вимкнено'}
            </Text>
          </View>
          <Switch
            value={devices.airFilter.enabled}
            onValueChange={() => handleToggleDevice('airFilter')}
            disabled={autoMode}
            trackColor={{ false: '#ddd', true: '#3498db' }}
          />
        </View>

        <View style={deviceStyles.controlRow}>
          <Text style={deviceStyles.controlLabel}>Режим:</Text>
          <View style={deviceStyles.powerButtons}>
            {[1, 2].map((mode) => (
              <TouchableOpacity
                key={mode}
                style={[
                  deviceStyles.powerButton,
                  devices.airFilter.mode === mode && deviceStyles.powerButtonActive,
                  autoMode && deviceStyles.powerButtonDisabled
                ]}
                onPress={() => handleFilterModeChange(mode)}
                disabled={autoMode}
              >
                <Text style={[
                  deviceStyles.powerButtonText,
                  devices.airFilter.mode === mode && deviceStyles.powerButtonTextActive
                ]}>
                  {mode === 1 ? 'Норм.' : 'Інтенс.'}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </View>

      {/* Журнал подій */}
      <View style={deviceStyles.card}>
        <Text style={deviceStyles.cardTitle}>📋 Журнал подій</Text>
        {deviceLogs.length > 0 ? (
          deviceLogs.map((log, index) => (
            <View key={index} style={deviceStyles.logRow}>
              <Text style={deviceStyles.logTime}>
                {new Date(log.timestamp).toLocaleTimeString('uk-UA')}
              </Text>
              <Text style={deviceStyles.logText}>
                {log.device_name}: {log.action} {log.value || ''}
              </Text>
            </View>
          ))
        ) : (
          <Text style={deviceStyles.noLogs}>Немає подій</Text>
        )}
      </View>
    </ScrollView>
  );
};

const deviceStyles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    padding: 16,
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
  },
  autoModeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  autoModeDesc: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
  },
  deviceHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  deviceIcon: {
    fontSize: 32,
    marginRight: 12,
  },
  deviceInfo: {
    flex: 1,
  },
  deviceName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  deviceStatus: {
    fontSize: 14,
    marginTop: 2,
  },
  statusOn: {
    color: '#27ae60',
  },
  statusOff: {
    color: '#95a5a6',
  },
  controlRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
  },
  controlLabel: {
    fontSize: 14,
    color: '#666',
  },
  powerButtons: {
    flexDirection: 'row',
  },
  powerButton: {
    backgroundColor: '#f0f0f0',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    marginLeft: 8,
  },
  powerButtonActive: {
    backgroundColor: '#3498db',
  },
  powerButtonDisabled: {
    opacity: 0.5,
  },
  powerButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
  },
  powerButtonTextActive: {
    color: '#fff',
  },
  logRow: {
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  logTime: {
    fontSize: 12,
    color: '#999',
  },
  logText: {
    fontSize: 14,
    color: '#333',
    marginTop: 2,
  },
  noLogs: {
    textAlign: 'center',
    color: '#999',
    padding: 20,
  },
});

export default DevicesScreen;
