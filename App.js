// ============================================
// ФАЙЛ 12: App.js
// ============================================
import React, { useState, useEffect } from 'react';
import { View, ActivityIndicator, StyleSheet, Text } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from './config/firebase';
import Database from './database/Database';
import SyncService from './services/SyncService';

import AuthScreen from './screens/AuthScreen';
import MonitoringScreen from './screens/MonitoringScreen';
import ChartsScreen from './screens/ChartsScreen';
import DevicesScreen from './screens/DevicesScreen';
import SettingsScreen from './screens/SettingsScreen';

const Tab = createBottomTabNavigator();

export default function App() {
  const [isLoading, setIsLoading] = useState(true);
  const [user, setUser] = useState(null);

  useEffect(() => {
    initializeApp();
  }, []);

  const initializeApp = async () => {
    try {
      // Ініціалізація БД
      await Database.init();
      console.log('✅ База даних ініціалізована');

      // Перевірка авторизації
      const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
        setUser(currentUser);
        
        if (currentUser) {
          console.log('✅ Користувач авторизований:', currentUser.email);
          // Запуск автосинхронізації
          SyncService.startAutoSync(currentUser.uid, 5);
        }
        
        setIsLoading(false);
      });

      return unsubscribe;
    } catch (err) {
      console.error('❌ Помилка ініціалізації:', err);
      setIsLoading(false);
    }
  };

  const handleAuthSuccess = (currentUser) => {
    setUser(currentUser);
    SyncService.startAutoSync(currentUser.uid, 5);
  };

  const handleLogout = () => {
    setUser(null);
  };

  if (isLoading) {
    return (
      <View style={appStyles.centerContainer}>
        <ActivityIndicator size="large" color="#3498db" />
        <Text style={appStyles.loadingText}>Завантаження...</Text>
      </View>
    );
  }

  if (!user) {
    return <AuthScreen onAuthSuccess={handleAuthSuccess} />;
  }

  return (
    <NavigationContainer>
      <Tab.Navigator
        screenOptions={{
          tabBarActiveTintColor: '#3498db',
          tabBarInactiveTintColor: '#95a5a6',
          tabBarStyle: {
            backgroundColor: '#fff',
            borderTopWidth: 1,
            borderTopColor: '#ecf0f1',
            elevation: 8,
            height: 60,
            paddingBottom: 8,
            paddingTop: 8,
          },
          tabBarLabelStyle: {
            fontSize: 12,
            fontWeight: '600',
          },
          headerStyle: {
            backgroundColor: '#3498db',
            elevation: 4,
          },
          headerTintColor: '#fff',
          headerTitleStyle: {
            fontWeight: 'bold',
            fontSize: 20,
          },
        }}
      >
        <Tab.Screen
          name="Monitoring"
          options={{
            tabBarLabel: 'Моніторинг',
            tabBarIcon: ({ color, size }) => (
              <Text style={{ fontSize: size, color }}>📊</Text>
            ),
            headerTitle: '❄️ Холодильний склад',
          }}
        >
          {props => <MonitoringScreen {...props} user={user} />}
        </Tab.Screen>

        <Tab.Screen
          name="Charts"
          component={ChartsScreen}
          options={{
            tabBarLabel: 'Графіки',
            tabBarIcon: ({ color, size }) => (
              <Text style={{ fontSize: size, color }}>📈</Text>
            ),
            headerTitle: '📈 Графіки',
          }}
        />

        <Tab.Screen
          name="Devices"
          component={DevicesScreen}
          options={{
            tabBarLabel: 'Пристрої',
            tabBarIcon: ({ color, size }) => (
              <Text style={{ fontSize: size, color }}>🔧</Text>
            ),
            headerTitle: '🔧 Керування пристроями',
          }}
        />

        <Tab.Screen
          name="Settings"
          options={{
            tabBarLabel: 'Налаштування',
            tabBarIcon: ({ color, size }) => (
              <Text style={{ fontSize: size, color }}>⚙️</Text>
            ),
            headerTitle: '⚙️ Налаштування',
          }}
        >
          {props => <SettingsScreen {...props} user={user} onLogout={handleLogout} />}
        </Tab.Screen>
      </Tab.Navigator>
    </NavigationContainer>
  );
}

const appStyles = StyleSheet.create({
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#666',
  },
});


