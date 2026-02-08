// Route Card Component - Displays route information
import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { MaterialCommunityIcons as Icon } from '@expo/vector-icons';
import { LINE_COLORS } from '../data/metroLines';

// Format time as human readable (e.g., "1h 18m" instead of "78 min")
const formatTime = (minutes) => {
  if (!minutes || minutes <= 0) return '0 min';
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  if (hours > 0 && mins > 0) return `${hours}h ${mins}m`;
  if (hours > 0) return `${hours}h`;
  return `${mins} min`;
};

const RouteCard = ({ route, fare, onPress, showDetails = true }) => {
  if (!route) return null;

  return (
    <TouchableOpacity style={styles.container} onPress={onPress} activeOpacity={0.8}>
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Icon name="train" size={24} color="#0066B3" />
          <View style={styles.headerInfo}>
            <Text style={styles.duration}>{formatTime(route.estimatedTime)}</Text>
            <Text style={styles.stations}>
              {route.totalStations} stations • {route.interchanges} interchange(s)
            </Text>
          </View>
        </View>
        {fare && (
          <View style={styles.fareContainer}>
            <Text style={styles.fareLabel}>Fare</Text>
            <Text style={styles.fareAmount}>₹{fare.finalFare}</Text>
          </View>
        )}
      </View>

      {showDetails && (
        <View style={styles.routePath}>
          {route.segments?.map((segment, index) => (
            <View key={index} style={styles.segmentContainer}>
              <View style={styles.segmentHeader}>
                <View
                  style={[styles.lineDot, { backgroundColor: segment.lineColor }]}
                />
                <Text style={styles.segmentLine}>
                  {segment.line?.toUpperCase() || 'UNKNOWN'} LINE
                </Text>
                <Text style={styles.segmentStations}>
                  {segment.stations.length} stations
                </Text>
              </View>

              <View style={styles.segmentDetails}>
                <View
                  style={[styles.lineBar, { backgroundColor: segment.lineColor }]}
                />
                <View style={styles.stationsList}>
                  <Text style={styles.stationName}>
                    {segment.startStation?.name}
                  </Text>
                  {segment.stations.length > 2 && (
                    <Text style={styles.moreStations}>
                      ... {segment.stations.length - 2} more stations ...
                    </Text>
                  )}
                  {segment.stations.length > 1 && (
                    <Text style={styles.stationName}>
                      {segment.endStation?.name}
                    </Text>
                  )}
                </View>
              </View>

              {index < route.segments.length - 1 && (
                <View style={styles.interchangeIndicator}>
                  <Icon name="swap-horizontal" size={16} color="#666" />
                  <Text style={styles.interchangeText}>
                    Change at {segment.endStation?.name}
                  </Text>
                </View>
              )}
            </View>
          ))}
        </View>
      )}

      <View style={styles.footer}>
        <View style={styles.footerItem}>
          <Icon name="clock-outline" size={16} color="#666" />
          <Text style={styles.footerText}>
            ~{formatTime(route.estimatedTime)}
          </Text>
        </View>
        <View style={styles.footerItem}>
          <Icon name="walk" size={16} color="#666" />
          <Text style={styles.footerText}>
            ~{Math.round(route.totalStations * 0.3)} km walk
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#FFF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerInfo: {
    marginLeft: 12,
  },
  duration: {
    fontSize: 20,
    fontWeight: '700',
    color: '#333',
  },
  stations: {
    fontSize: 13,
    color: '#666',
    marginTop: 2,
  },
  fareContainer: {
    alignItems: 'flex-end',
  },
  fareLabel: {
    fontSize: 12,
    color: '#666',
  },
  fareAmount: {
    fontSize: 22,
    fontWeight: '700',
    color: '#2E7D32',
  },
  routePath: {
    marginBottom: 16,
  },
  segmentContainer: {
    marginBottom: 8,
  },
  segmentHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  lineDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  segmentLine: {
    fontSize: 12,
    fontWeight: '600',
    color: '#333',
    marginLeft: 8,
  },
  segmentStations: {
    fontSize: 12,
    color: '#666',
    marginLeft: 8,
  },
  segmentDetails: {
    flexDirection: 'row',
    paddingLeft: 5,
  },
  lineBar: {
    width: 3,
    borderRadius: 2,
    marginRight: 12,
  },
  stationsList: {
    flex: 1,
    paddingVertical: 4,
  },
  stationName: {
    fontSize: 14,
    color: '#333',
    marginBottom: 4,
  },
  moreStations: {
    fontSize: 12,
    color: '#999',
    fontStyle: 'italic',
    marginVertical: 4,
  },
  interchangeIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF3E0',
    padding: 8,
    borderRadius: 8,
    marginTop: 8,
    marginLeft: 20,
  },
  interchangeText: {
    fontSize: 12,
    color: '#E65100',
    marginLeft: 6,
    fontWeight: '500',
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
  },
  footerItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  footerText: {
    fontSize: 12,
    color: '#666',
    marginLeft: 4,
  },
});

export default RouteCard;
