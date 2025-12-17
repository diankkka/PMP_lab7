// ============================================
// ФАЙЛ 5: database/SensorDAO.js
// ============================================
import Database from './Database';

class SensorDAO {
  async _waitForDB() {
    let attempts = 0;
    while (!Database.getDatabase() && attempts < 50) {
      await new Promise(resolve => setTimeout(resolve, 100));
      attempts++;
    }
    
    const db = Database.getDatabase();
    if (!db) {
      throw new Error('База даних не ініціалізована');
    }
    return db;
  }

  async addReading(sensorData, userId = null) {
    const db = await this._waitForDB();
    
    try {
      const result = await db.runAsync(
        `INSERT INTO sensor_data 
        (timestamp, temperature, humidity, air_quality, door_open, user_id, synced) 
        VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [sensorData.timestamp, sensorData.temperature, sensorData.humidity, 
         sensorData.airQuality, sensorData.doorOpen ? 1 : 0, userId, 0]
      );
      
      return result.lastInsertRowId;
    } catch (error) {
      console.error('❌ Помилка додавання запису:', error);
      throw error;
    }
  }

  async getAllReadings() {
    const db = await this._waitForDB();
    
    try {
      const results = await db.getAllAsync(
        'SELECT * FROM sensor_data ORDER BY timestamp DESC'
      );
      return results;
    } catch (error) {
      console.error('❌ Помилка читання:', error);
      return [];
    }
  }

  async getReadingsByTimeRange(startTime, endTime) {
    const db = await this._waitForDB();
    
    try {
      const results = await db.getAllAsync(
        'SELECT * FROM sensor_data WHERE timestamp BETWEEN ? AND ? ORDER BY timestamp ASC',
        [startTime, endTime]
      );
      return results;
    } catch (error) {
      console.error('❌ Помилка читання діапазону:', error);
      return [];
    }
  }

  async getUnsyncedReadings() {
    const db = await this._waitForDB();
    
    try {
      const results = await db.getAllAsync(
        'SELECT * FROM sensor_data WHERE synced = 0 ORDER BY timestamp ASC'
      );
      return results;
    } catch (error) {
      console.error('❌ Помилка читання несинхронізованих:', error);
      return [];
    }
  }

  async markAsSynced(id, firebaseId) {
    const db = await this._waitForDB();
    
    try {
      await db.runAsync(
        'UPDATE sensor_data SET synced = 1, firebase_id = ? WHERE id = ?',
        [firebaseId, id]
      );
    } catch (error) {
      console.error('❌ Помилка позначення синхронізації:', error);
    }
  }

  async getStatistics(startTime = 0, endTime = Date.now()) {
    const db = await this._waitForDB();
    
    try {
      const stats = await db.getFirstAsync(
        `SELECT 
          COUNT(*) as count,
          AVG(temperature) as avgTemp,
          MIN(temperature) as minTemp,
          MAX(temperature) as maxTemp,
          AVG(humidity) as avgHumidity,
          MIN(humidity) as minHumidity,
          MAX(humidity) as maxHumidity,
          AVG(air_quality) as avgAirQuality,
          MIN(air_quality) as minAirQuality,
          MAX(air_quality) as maxAirQuality
         FROM sensor_data 
         WHERE timestamp BETWEEN ? AND ?`,
        [startTime, endTime]
      );
      return stats;
    } catch (error) {
      console.error('❌ Помилка статистики:', error);
      return {};
    }
  }

  async getLatestReading() {
    const db = await this._waitForDB();
    
    try {
      const result = await db.getFirstAsync(
        'SELECT * FROM sensor_data ORDER BY timestamp DESC LIMIT 1'
      );
      return result;
    } catch (error) {
      console.error('❌ Помилка читання останнього запису:', error);
      return null;
    }
  }

  async addDeviceLog(deviceName, action, value = null, reason = null) {
    const db = await this._waitForDB();
    
    try {
      await db.runAsync(
        `INSERT INTO device_logs (timestamp, device_name, action, value, reason)
         VALUES (?, ?, ?, ?, ?)`,
        [Date.now(), deviceName, action, value, reason]
      );
    } catch (error) {
      console.error('❌ Помилка логування:', error);
    }
  }

  async getDeviceLogs(limit = 50) {
    const db = await this._waitForDB();
    
    try {
      const results = await db.getAllAsync(
        'SELECT * FROM device_logs ORDER BY timestamp DESC LIMIT ?',
        [limit]
      );
      return results;
    } catch (error) {
      console.error('❌ Помилка читання логів:', error);
      return [];
    }
  }

  async deleteAllReadings() {
    const db = await this._waitForDB();
    
    try {
      const result = await db.runAsync('DELETE FROM sensor_data');
      return result.changes;
    } catch (error) {
      console.error('❌ Помилка видалення:', error);
      return 0;
    }
  }
}

export default new SensorDAO();
