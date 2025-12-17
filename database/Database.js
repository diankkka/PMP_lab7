// ============================================
// ФАЙЛ 4: database/Database.js
// ============================================
import * as SQLite from 'expo-sqlite';

class Database {
  constructor() {
    this.db = null;
  }

  async init() {
    try {
      console.log('🔄 Починаємо ініціалізацію БД...');
      this.db = await SQLite.openDatabaseAsync('cold_storage.db');
      console.log('✅ БД відкрита успішно');
      
      await this.createTables();
      console.log('✅ База даних повністю ініціалізована');
      
      await this.verifyTables();
    } catch (error) {
      console.error('❌ Помилка БД:', error);
    }
  }

  async createTables() {
    const query = `
      CREATE TABLE IF NOT EXISTS sensor_data (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        timestamp INTEGER NOT NULL,
        temperature REAL NOT NULL,
        humidity REAL NOT NULL,
        air_quality REAL NOT NULL,
        door_open INTEGER DEFAULT 0,
        user_id TEXT,
        synced INTEGER DEFAULT 0,
        firebase_id TEXT
      );
      
      CREATE TABLE IF NOT EXISTS device_logs (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        timestamp INTEGER NOT NULL,
        device_name TEXT NOT NULL,
        action TEXT NOT NULL,
        value TEXT,
        reason TEXT
      );
      
      CREATE INDEX IF NOT EXISTS idx_timestamp ON sensor_data(timestamp);
      CREATE INDEX IF NOT EXISTS idx_synced ON sensor_data(synced);
      CREATE INDEX IF NOT EXISTS idx_device_logs_timestamp ON device_logs(timestamp);
    `;
    
    try {
      console.log('🔄 Створюємо таблиці...');
      await this.db.execAsync(query);
      console.log('✅ Таблиці створені');
    } catch (error) {
      console.error('❌ Помилка створення таблиць:', error);
    }
  }

  async verifyTables() {
    try {
      const result = await this.db.getAllAsync(
        "SELECT name FROM sqlite_master WHERE type='table'"
      );
      console.log('📋 Існуючі таблиці:', result);
      
      const count = await this.db.getFirstAsync('SELECT COUNT(*) as count FROM sensor_data');
      console.log('📊 Кількість записів у БД:', count);
    } catch (error) {
      console.error('❌ Помилка перевірки таблиць:', error);
    }
  }

  getDatabase() {
    if (!this.db) {
      console.warn('⚠️ База даних не ініціалізована!');
    }
    return this.db;
  }
}

export default new Database();
