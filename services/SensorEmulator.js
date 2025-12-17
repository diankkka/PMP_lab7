// ============================================
// ФАЙЛ 2: services/SensorEmulator.js
// ============================================
class SensorEmulator {
  constructor() {
    this.temperature = 2.5; // Початкова температура 2.5°C
    this.humidity = 70; // Початкова вологість 70%
    this.airQuality = 150; // Початкова якість повітря
    
    this.doorOpen = false; // Стан дверей
    this.lastDoorToggle = Date.now();
    
    this.trends = {
      temperature: 0,
      humidity: 0,
      airQuality: 0
    };
  }

  // Генерація реалістичної температури (0-5°C)
  generateTemperature() {
    // Періодичне відкриття дверей (кожні 5-10 хвилин)
    if (Date.now() - this.lastDoorToggle > 300000 + Math.random() * 300000) {
      this.doorOpen = !this.doorOpen;
      this.lastDoorToggle = Date.now();
    }

    // Якщо двері відкриті - температура різко зростає
    if (this.doorOpen) {
      this.temperature += Math.random() * 0.8;
    } else {
      // Повільне охолодження
      if (this.temperature > 2.5) {
        this.temperature -= Math.random() * 0.2;
      } else {
        this.temperature += (Math.random() - 0.5) * 0.1;
      }
    }

    // Додаємо шум
    this.temperature += (Math.random() - 0.5) * 0.3;

    // Обмежуємо діапазон 0-5°C (з можливими аномаліями до 7°C)
    this.temperature = Math.max(0, Math.min(7, this.temperature));

    return parseFloat(this.temperature.toFixed(2));
  }

  // Генерація реалістичної вологості (60-80%)
  generateHumidity() {
    // Повільні зміни вологості
    this.trends.humidity += (Math.random() - 0.5) * 0.05;
    this.trends.humidity = Math.max(-0.5, Math.min(0.5, this.trends.humidity));

    this.humidity += this.trends.humidity;
    
    // Шум
    this.humidity += (Math.random() - 0.5) * 0.5;

    // Обмежуємо діапазон 60-80% (з можливими аномаліями до 85%)
    this.humidity = Math.max(55, Math.min(85, this.humidity));

    return parseFloat(this.humidity.toFixed(1));
  }

  // Генерація забруднення повітря (0-500 µg/m³)
  generateAirQuality() {
    // Повільні зміни забруднення
    this.trends.airQuality += (Math.random() - 0.5) * 2;
    this.trends.airQuality = Math.max(-10, Math.min(10, this.trends.airQuality));

    this.airQuality += this.trends.airQuality;

    // Випадкові сплески забруднення
    if (Math.random() < 0.05) {
      this.airQuality += Math.random() * 100;
    }

    // Шум
    this.airQuality += (Math.random() - 0.5) * 10;

    // Обмежуємо діапазон 0-500 µg/m³
    this.airQuality = Math.max(0, Math.min(600, this.airQuality));

    return parseFloat(this.airQuality.toFixed(1));
  }

  // Генерація всіх даних разом
  generateSensorData() {
    return {
      temperature: this.generateTemperature(),
      humidity: this.generateHumidity(),
      airQuality: this.generateAirQuality(),
      timestamp: Date.now(),
      doorOpen: this.doorOpen
    };
  }

  // Симуляція впливу пристроїв на показники
  applyDeviceEffects(devices) {
    // Холодильна установка впливає на температуру
    if (devices.coolingUnit.enabled) {
      const coolingPower = devices.coolingUnit.power;
      this.temperature -= coolingPower * 0.1;
    }

    // Осушувач впливає на вологість
    if (devices.dehumidifier.enabled) {
      this.humidity -= 0.3;
    }

    // Фільтр впливає на якість повітря
    if (devices.airFilter.enabled) {
      const filterMode = devices.airFilter.mode;
      this.airQuality -= filterMode * 5;
    }
  }
}

export default new SensorEmulator();
