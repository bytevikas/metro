// Line Details Screen - Shows stations on a metro line
import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  FlatList,
} from 'react-native';
import { MaterialCommunityIcons as Icon } from '@expo/vector-icons';
import { METRO_LINES, LINE_COLORS } from '../data/metroLines';
import { LINE_STATIONS } from '../data/stations';

const LineDetailsScreen = ({ route, navigation }) => {
  const { lineId } = route.params || {};
  const line = METRO_LINES[lineId];
  const stations = LINE_STATIONS[lineId] || [];
  const lineColor = LINE_COLORS[lineId] || '#666';

  if (!line) {
    return (
      <View style={styles.errorContainer}>
        <Icon name="alert-circle-outline" size={60} color="#999" />
        <Text style={styles.errorText}>Line not found</Text>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.backButtonText}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const renderStation = ({ item, index }) => (
    <View style={styles.stationItem}>
      <View style={styles.stationLine}>
        <View style={[styles.lineConnector, { backgroundColor: lineColor }]} />
        <View style={[styles.stationDot, { borderColor: lineColor }]}>
          {item.isInterchange && (
            <View style={[styles.interchangeDot, { backgroundColor: lineColor }]} />
          )}
        </View>
        {index < stations.length - 1 && (
          <View style={[styles.lineConnector, { backgroundColor: lineColor }]} />
        )}
      </View>
      <View style={styles.stationInfo}>
        <Text style={styles.stationName}>{item.name}</Text>
        <Text style={styles.stationHindi}>{item.hindi}</Text>
        {item.lines && item.lines.length > 1 && (
          <View style={styles.interchangeInfo}>
            <Icon name="swap-horizontal" size={14} color="#FF9800" />
            <Text style={styles.interchangeText}>
              Interchange: {item.lines.filter(l => l !== lineId).join(', ').toUpperCase()}
            </Text>
          </View>
        )}
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={[styles.header, { backgroundColor: lineColor }]}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Icon name="arrow-left" size={24} color="#FFF" />
        </TouchableOpacity>
        <View style={styles.headerInfo}>
          <Text style={styles.headerTitle}>{line.name}</Text>
          <Text style={styles.headerSubtitle}>
            {stations.length} stations
          </Text>
        </View>
        <View style={styles.headerIcon}>
          <Icon name="train" size={24} color="#FFF" />
        </View>
      </View>

      <View style={styles.infoCard}>
        <View style={styles.infoItem}>
          <Icon name="map-marker-path" size={20} color={lineColor} />
          <Text style={styles.infoText}>
            {stations[0]?.name} ↔ {stations[stations.length - 1]?.name}
          </Text>
        </View>
        <View style={styles.infoItem}>
          <Icon name="clock-outline" size={20} color={lineColor} />
          <Text style={styles.infoText}>
            ~{Math.round(stations.length * 2.5)} min end-to-end
          </Text>
        </View>
      </View>

      <FlatList
        data={stations}
        renderItem={renderStation}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.stationsList}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    paddingTop: 50,
  },
  headerInfo: {
    flex: 1,
    marginLeft: 16,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#FFF',
  },
  headerSubtitle: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.8)',
    marginTop: 2,
  },
  headerIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  infoCard: {
    backgroundColor: '#FFF',
    margin: 16,
    padding: 16,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  infoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 4,
  },
  infoText: {
    fontSize: 14,
    color: '#666',
    marginLeft: 8,
  },
  stationsList: {
    paddingHorizontal: 16,
    paddingBottom: 20,
  },
  stationItem: {
    flexDirection: 'row',
    backgroundColor: '#FFF',
    marginBottom: 1,
  },
  stationLine: {
    width: 40,
    alignItems: 'center',
  },
  lineConnector: {
    width: 4,
    flex: 1,
  },
  stationDot: {
    width: 16,
    height: 16,
    borderRadius: 8,
    borderWidth: 3,
    backgroundColor: '#FFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  interchangeDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  stationInfo: {
    flex: 1,
    paddingVertical: 12,
    paddingRight: 16,
  },
  stationName: {
    fontSize: 16,
    fontWeight: '500',
    color: '#333',
  },
  stationHindi: {
    fontSize: 12,
    color: '#666',
    marginTop: 2,
  },
  interchangeInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  interchangeText: {
    fontSize: 12,
    color: '#FF9800',
    marginLeft: 4,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  errorText: {
    fontSize: 16,
    color: '#999',
    marginTop: 16,
  },
  backButton: {
    marginTop: 20,
    paddingHorizontal: 24,
    paddingVertical: 12,
    backgroundColor: '#0066B3',
    borderRadius: 8,
  },
  backButtonText: {
    color: '#FFF',
    fontWeight: '600',
  },
});

export default LineDetailsScreen;
