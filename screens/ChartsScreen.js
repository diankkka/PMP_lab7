// ============================================
// ФАЙЛ 9: screens/ChartsScreen.js
// ============================================
import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, Dimensions } from 'react-native';
import { LineChart } from 'react-native-chart-kit';
import SensorDAO from '../database/SensorDAO';

const screenWidth = Dimensions.get('window').width;

const ChartsScreen = () => {
  const [data, setData] = useState([]);
  const [timeRange, setTimeRange] = useState('1h');
  const [statistics, setStatistics] = useState(null);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadData();
  }, [timeRange]);

  const loadData = async () => {
    const now = Date.now();
    let startTime;

    switch (timeRange) {
      case '1h':
        startTime = now - 60 * 60 * 1000;
        break;
      case '6h':
        startTime = now - 6 * 60 * 60 * 1000;
        break;
      case '24h':
        startTime = now - 24 * 60 * 60 * 1000;
        break;
      case '7d':
        startTime = now - 7 * 24 * 60 * 60 * 1000;
        break;
      default:
        startTime = 0;
    }

    const readings = await SensorDAO.getReadingsByTimeRange(startTime, now);
    setData(readings);

    const stats = await SensorDAO.getStatistics(startTime, now);
    setStatistics(stats);
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  const prepareChartData = (dataKey) => {
    if (!data || data.length === 0) return null;

    const maxPoints = 30;
    const step = Math.ceil(data.length / maxPoints);
    const sampledData = data.filter((_, index) => index % step === 0);

    return {
      labels: sampledData.map(item => {
        const date = new Date(item.timestamp);
        if (timeRange === '1h' || timeRange === '6h') {
          return date.toLocaleTimeString('uk-UA', { hour: '2-digit', minute: '2-digit' });
        } else {
          return date.toLocaleDateString('uk-UA', { day: '2-digit', month: '2-digit' });
        }
      }),
      datasets: [{
        data: sampledData.map(item => item[dataKey]),
      }]
    };
  };

  const renderChart = (title, dataKey, color, unit, yAxisSuffix) => {
    const chartData = prepareChartData(dataKey);
    if (!chartData) return null;

    const chartWidth = Math.max(screenWidth - 32, chartData.labels.length * 40);

    return (
      <View style={chartStyles.chartContainer}>
        <Text style={chartStyles.chartTitle}>{title}</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={true}>
          <LineChart
            data={chartData}
            width={chartWidth}
            height={220}
            chartConfig={{
              backgroundColor: '#fff',
              backgroundGradientFrom: '#fff',
              backgroundGradientTo: '#fff',
              decimalPlaces: 1,
              color: (opacity = 1) => `rgba(${color}, ${opacity})`,
              labelColor: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
              propsForDots: {
                r: '3',
                strokeWidth: '2',
              },
            }}
            bezier
            style={chartStyles.chart}
            yAxisSuffix={yAxisSuffix}
          />
        </ScrollView>
      </View>
    );
  };

  const timeRangeOptions = [
    { label: '1 год', value: '1h' },
    { label: '6 год', value: '6h' },
    { label: '24 год', value: '24h' },
    { label: '7 днів', value: '7d' },
  ];

  return (
    <ScrollView style={chartStyles.container}>
      <View style={chartStyles.timeRangeContainer}>
        {timeRangeOptions.map((option) => (
          <TouchableOpacity
            key={option.value}
            style={[
              chartStyles.timeRangeButton,
              timeRange === option.value && chartStyles.timeRangeButtonActive,
            ]}
            onPress={() => setTimeRange(option.value)}
          >
            <Text
              style={[
                chartStyles.timeRangeText,
                timeRange === option.value && chartStyles.timeRangeTextActive,
              ]}
            >
              {option.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {statistics && (
        <View style={chartStyles.statsCard}>
          <Text style={chartStyles.statsTitle}>📊 Статистика за період</Text>
          
          <View style={chartStyles.statRow}>
            <Text style={chartStyles.statLabel}>🌡️ Температура:</Text>
            <Text style={chartStyles.statValue}>
              {statistics.minTemp?.toFixed(1)}°C - {statistics.maxTemp?.toFixed(1)}°C
              (Ø {statistics.avgTemp?.toFixed(1)}°C)
            </Text>
          </View>

          <View style={chartStyles.statRow}>
            <Text style={chartStyles.statLabel}>💧 Вологість:</Text>
            <Text style={chartStyles.statValue}>
              {statistics.minHumidity?.toFixed(1)}% - {statistics.maxHumidity?.toFixed(1)}%
              (Ø {statistics.avgHumidity?.toFixed(1)}%)
            </Text>
          </View>

          <View style={chartStyles.statRow}>
            <Text style={chartStyles.statLabel}>🌪️ Якість повітря:</Text>
            <Text style={chartStyles.statValue}>
              {statistics.minAirQuality?.toFixed(0)} - {statistics.maxAirQuality?.toFixed(0)}
              (Ø {statistics.avgAirQuality?.toFixed(0)}) µg/m³
            </Text>
          </View>

          <View style={chartStyles.statRow}>
            <Text style={chartStyles.statLabel}>📈 Записів:</Text>
            <Text style={chartStyles.statValue}>{statistics.count || 0}</Text>
          </View>
        </View>
      )}

      {renderChart('🌡️ Температура', 'temperature', '52, 152, 219', '°C', '°C')}
      {renderChart('💧 Вологість', 'humidity', '46, 204, 113', '%', '%')}
      {renderChart('🌪️ Якість повітря', 'air_quality', '155, 89, 182', ' µg/m³', '')}

      <TouchableOpacity style={chartStyles.refreshButton} onPress={onRefresh}>
        <Text style={chartStyles.refreshButtonText}>🔄 Оновити дані</Text>
      </TouchableOpacity>

      <View style={chartStyles.infoCard}>
        <Text style={chartStyles.infoText}>• Потягніть вниз для оновлення</Text>
        <Text style={chartStyles.infoText}>• Прокручуйте графіки горизонтально</Text>
        <Text style={chartStyles.infoText}>• Дані збираються кожні 5 секунд</Text>
      </View>
    </ScrollView>
  );
};

const chartStyles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    padding: 16,
  },
  timeRangeContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  timeRangeButton: {
    flex: 1,
    backgroundColor: '#fff',
    padding: 12,
    borderRadius: 8,
    marginHorizontal: 4,
    alignItems: 'center',
    elevation: 1,
  },
  timeRangeButtonActive: {
    backgroundColor: '#3498db',
    elevation: 3,
  },
  timeRangeText: {
    fontSize: 12,
    color: '#666',
    fontWeight: '500',
  },
  timeRangeTextActive: {
    color: '#fff',
    fontWeight: 'bold',
  },
  statsCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    elevation: 2,
  },
  statsTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  statRow: {
    marginBottom: 8,
  },
  statLabel: {
    fontSize: 14,
    color: '#666',
    marginBottom: 2,
  },
  statValue: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  chartContainer: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    elevation: 2,
  },
  chartTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  chart: {
    marginVertical: 8,
    borderRadius: 16,
  },
  refreshButton: {
    backgroundColor: '#27ae60',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginBottom: 16,
    elevation: 2,
  },
  refreshButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  infoCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    elevation: 2,
  },
  infoText: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
});

export default ChartsScreen;
