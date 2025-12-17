// ============================================
// ФАЙЛ 6: services/SyncService.js
// ============================================
import { ref, push, set, get } from 'firebase/database';
import { database } from '../config/firebase';
import SensorDAO from '../database/SensorDAO';
import NetInfo from '@react-native-community/netinfo';

class SyncService {
  constructor() {
    this.isSyncing = false;
    this.listeners = [];
    this.lastSyncTime = null;
  }

  addSyncListener(callback) {
    this.listeners.push(callback);
  }

  notifyListeners(status, message = '') {
    this.listeners.forEach(cb => cb(status, message));
  }

  async uploadData(userId) {
    if (this.isSyncing) return;
    this.isSyncing = true;
    this.notifyListeners('uploading', 'Завантаження даних...');

    try {
      const unsyncedData = await SensorDAO.getUnsyncedReadings();
      console.log('📤 Завантаження на сервер:', unsyncedData.length, 'записів');

      if (unsyncedData.length === 0) {
        this.notifyListeners('synced', 'Немає нових даних');
        this.isSyncing = false;
        return;
      }

      for (const record of unsyncedData) {
        const userRef = ref(database, `users/${userId}/sensor_data`);
        const newRecordRef = push(userRef);
        
        await set(newRecordRef, {
          timestamp: record.timestamp,
          temperature: record.temperature,
          humidity: record.humidity,
          air_quality: record.air_quality,
          door_open: record.door_open
        });

        await SensorDAO.markAsSynced(record.id, newRecordRef.key);
      }

      this.lastSyncTime = Date.now();
      console.log('✅ Дані успішно завантажено');
      this.notifyListeners('synced', `Синхронізовано ${unsyncedData.length} записів`);
    } catch (error) {
      console.error('❌ Помилка завантаження:', error);
      this.notifyListeners('error', 'Помилка синхронізації');
    } finally {
      this.isSyncing = false;
    }
  }

  async downloadData(userId) {
    // Тут можна реалізувати завантаження даних з сервера
    // Для цієї лабораторної достатньо відвантаження
  }

  async autoSync(userId) {
    const netInfo = await NetInfo.fetch();
    
    if (netInfo.isConnected && !this.isSyncing) {
      await this.uploadData(userId);
    } else if (!netInfo.isConnected) {
      this.notifyListeners('offline', 'Немає підключення');
    }
  }

  startAutoSync(userId, intervalMinutes = 5) {
    // Відстежування з'єднання
    NetInfo.addEventListener(state => {
      if (state.isConnected && !this.isSyncing) {
        this.autoSync(userId);
      }
    });

    // Періодична синхронізація
    setInterval(() => {
      this.autoSync(userId);
    }, intervalMinutes * 60 * 1000);
  }

  getLastSyncTime() {
    return this.lastSyncTime;
  }
}

export default new SyncService();