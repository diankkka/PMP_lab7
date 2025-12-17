// ============================================
// ФАЙЛ 3: services/DeviceController.js
// ============================================
class DeviceController {
  constructor() {
    this.devices = {
      coolingUnit: {
        name: 'Холодильна установка',
        enabled: false,
        power: 1, // 1-3
        icon: '❄️'
      },
      dehumidifier: {
        name: 'Осушувач',
        enabled: false,
        icon: '💨'
      },
      airFilter: {
        name: 'Система фільтрації',
        enabled: false,
        mode: 1, // 1-2
        icon: '🌪️'
      }
    };

    this.autoMode = true;
    this.rules = {
      temperatureThreshold: 4,
      humidityThreshold: 75,
      airQualityThreshold: 300
    };
  }

  // Отримати стан всіх пристроїв
  getDevices() {
    return this.devices;
  }

  // Отримати правила
  getRules() {
    return this.rules;
  }

  // Оновити правила
  updateRules(newRules) {
    this.rules = { ...this.rules, ...newRules };
  }

  // Увімкнути/вимкнути пристрій
  toggleDevice(deviceKey) {
    if (this.devices[deviceKey]) {
      this.devices[deviceKey].enabled = !this.devices[deviceKey].enabled;
      console.log(`${deviceKey}: ${this.devices[deviceKey].enabled ? 'ON' : 'OFF'}`);
    }
  }

  // Змінити потужність холодильної установки
  setCoolingPower(power) {
    this.devices.coolingUnit.power = Math.max(1, Math.min(3, power));
  }

  // Змінити режим фільтра
  setFilterMode(mode) {
    this.devices.airFilter.mode = Math.max(1, Math.min(2, mode));
  }

  // Автоматичне керування на основі даних сенсорів
  autoControl(sensorData) {
    if (!this.autoMode) return;

    // Правило 1: Якщо T > 4°C → включити холодильну установку на максимум
    if (sensorData.temperature > this.rules.temperatureThreshold) {
      if (!this.devices.coolingUnit.enabled) {
        this.devices.coolingUnit.enabled = true;
        console.log('🚨 Температура висока! Увімкнено охолодження');
      }
      this.devices.coolingUnit.power = 3; // Максимум
    } else if (sensorData.temperature < this.rules.temperatureThreshold - 1) {
      if (this.devices.coolingUnit.enabled) {
        this.devices.coolingUnit.enabled = false;
        console.log('✅ Температура нормалізувалась. Вимкнено охолодження');
      }
    }

    // Правило 2: Якщо RH > 75% → активувати осушувач
    if (sensorData.humidity > this.rules.humidityThreshold) {
      if (!this.devices.dehumidifier.enabled) {
        this.devices.dehumidifier.enabled = true;
        console.log('🚨 Вологість висока! Увімкнено осушувач');
      }
    } else if (sensorData.humidity < this.rules.humidityThreshold - 5) {
      if (this.devices.dehumidifier.enabled) {
        this.devices.dehumidifier.enabled = false;
        console.log('✅ Вологість нормалізувалась. Вимкнено осушувач');
      }
    }

    // Правило 3: Якщо забруднення > 300 µg/m³ → включити фільтрацію
    if (sensorData.airQuality > this.rules.airQualityThreshold) {
      if (!this.devices.airFilter.enabled) {
        this.devices.airFilter.enabled = true;
        this.devices.airFilter.mode = 2; // Інтенсивний режим
        console.log('🚨 Забруднення високе! Увімкнено фільтрацію');
      }
    } else if (sensorData.airQuality < this.rules.airQualityThreshold - 50) {
      if (this.devices.airFilter.enabled) {
        this.devices.airFilter.enabled = false;
        console.log('✅ Повітря чисте. Вимкнено фільтрацію');
      }
    }
  }

  // Увімкнути/вимкнути автоматичний режим
  setAutoMode(enabled) {
    this.autoMode = enabled;
    console.log(`Автоматичний режим: ${enabled ? 'ON' : 'OFF'}`);
  }
}

export default new DeviceController();