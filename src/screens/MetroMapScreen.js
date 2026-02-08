// Metro Map Screen - Full Metro Network View
import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Dimensions,
} from 'react-native';
import { MaterialCommunityIcons as Icon } from '@expo/vector-icons';
import MetroMap from '../components/MetroMap';
import { METRO_LINES, LINE_COLORS } from '../data/metroLines';
import { getStationById } from '../data/stations';

const { width } = Dimensions.get('window');

const MetroMapScreen = ({ navigation }) => {
  const [selectedStation, setSelectedStation] = useState(null);
  const [selectedLines, setSelectedLines] = useState(Object.keys(LINE_COLORS));
  const [showLegend, setShowLegend] = useState(false);

  const handleStationPress = (station) => {
    setSelectedStation(station);
  };

  const toggleLine = (lineId) => {
    if (selectedLines.includes(lineId)) {
      setSelectedLines(selectedLines.filter((l) => l !== lineId));
    } else {
      setSelectedLines([...selectedLines, lineId]);
    }
  };

  const selectAllLines = () => {
    setSelectedLines(Object.keys(LINE_COLORS));
  };

  const clearAllLines = () => {
    setSelectedLines([]);
  };

  const handleNavigateFrom = () => {
    if (selectedStation) {
      navigation.navigate('Home', { fromStation: selectedStation });
    }
  };

  const handleNavigateTo = () => {
    if (selectedStation) {
      navigation.navigate('Home', { toStation: selectedStation });
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Icon name="arrow-left" size={24} color="#333" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Delhi Metro Map</Text>
        <TouchableOpacity onPress={() => setShowLegend(!showLegend)}>
          <Icon name="information-outline" size={24} color="#333" />
        </TouchableOpacity>
      </View>

      <View style={styles.mapContainer}>
        <MetroMap
          showAllLines
          selectedStation={selectedStation}
          onStationPress={handleStationPress}
        />
      </View>

      {showLegend && (
        <View style={styles.legendPanel}>
          <View style={styles.legendHeader}>
            <Text style={styles.legendTitle}>Metro Lines</Text>
            <View style={styles.legendActions}>
              <TouchableOpacity onPress={selectAllLines}>
                <Text style={styles.legendAction}>All</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={clearAllLines}>
                <Text style={styles.legendAction}>None</Text>
              </TouchableOpacity>
            </View>
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {Object.values(METRO_LINES).map((line) => (
              <TouchableOpacity
                key={line.id}
                style={[
                  styles.legendItem,
                  selectedLines.includes(line.id) && styles.legendItemActive,
                ]}
                onPress={() => toggleLine(line.id)}
              >
                <View style={[styles.legendColor, { backgroundColor: line.color }]} />
                <Text
                  style={[
                    styles.legendName,
                    !selectedLines.includes(line.id) && styles.legendNameInactive,
                  ]}
                >
                  {line.name}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      )}

      {selectedStation && (
        <View style={styles.stationPanel}>
          <View style={styles.stationPanelHeader}>
            <View>
              <Text style={styles.stationPanelName}>{selectedStation.name}</Text>
              <Text style={styles.stationPanelHindi}>{selectedStation.hindi}</Text>
            </View>
            <TouchableOpacity onPress={() => setSelectedStation(null)}>
              <Icon name="close" size={24} color="#666" />
            </TouchableOpacity>
          </View>

          <View style={styles.stationLines}>
            {selectedStation.lines?.map((lineId) => (
              <View
                key={lineId}
                style={[styles.stationLineTag, { backgroundColor: LINE_COLORS[lineId] }]}
              >
                <Text style={styles.stationLineText}>{lineId?.toUpperCase() || ''}</Text>
              </View>
            ))}
            {selectedStation.lines?.length > 1 && (
              <View style={styles.interchangeBadge}>
                <Icon name="swap-horizontal" size={14} color="#FF9800" />
                <Text style={styles.interchangeText}>Interchange</Text>
              </View>
            )}
          </View>

          <View style={styles.stationActions}>
            <TouchableOpacity
              style={styles.stationActionButton}
              onPress={handleNavigateFrom}
            >
              <Icon name="ray-start" size={20} color="#4CAF50" />
              <Text style={styles.stationActionText}>Start from here</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.stationActionButton}
              onPress={handleNavigateTo}
            >
              <Icon name="flag" size={20} color="#F44336" />
              <Text style={styles.stationActionText}>Go to here</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      <View style={styles.controls}>
        <TouchableOpacity style={styles.controlButton}>
          <Icon name="plus" size={24} color="#333" />
        </TouchableOpacity>
        <TouchableOpacity style={styles.controlButton}>
          <Icon name="minus" size={24} color="#333" />
        </TouchableOpacity>
        <TouchableOpacity style={styles.controlButton}>
          <Icon name="crosshairs-gps" size={24} color="#0066B3" />
        </TouchableOpacity>
      </View>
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
    justifyContent: 'space-between',
    padding: 16,
    paddingTop: 50,
    backgroundColor: '#FFF',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
  },
  mapContainer: {
    flex: 1,
  },
  legendPanel: {
    position: 'absolute',
    top: 100,
    left: 16,
    right: 16,
    backgroundColor: 'rgba(255,255,255,0.95)',
    borderRadius: 12,
    padding: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
  },
  legendHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  legendTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  legendActions: {
    flexDirection: 'row',
  },
  legendAction: {
    fontSize: 12,
    color: '#0066B3',
    marginLeft: 16,
    fontWeight: '500',
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#F5F5F5',
    marginRight: 8,
  },
  legendItemActive: {
    backgroundColor: '#E3F2FD',
  },
  legendColor: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 6,
  },
  legendName: {
    fontSize: 12,
    color: '#333',
    fontWeight: '500',
  },
  legendNameInactive: {
    color: '#999',
  },
  stationPanel: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#FFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    paddingBottom: 30,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 10,
  },
  stationPanelHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  stationPanelName: {
    fontSize: 20,
    fontWeight: '700',
    color: '#333',
  },
  stationPanelHindi: {
    fontSize: 14,
    color: '#666',
    marginTop: 2,
  },
  stationLines: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    marginBottom: 16,
  },
  stationLineTag: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    marginRight: 8,
    marginBottom: 4,
  },
  stationLineText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#FFF',
  },
  interchangeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF3E0',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  interchangeText: {
    fontSize: 11,
    fontWeight: '500',
    color: '#E65100',
    marginLeft: 4,
  },
  stationActions: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  stationActionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F5F5F5',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 12,
  },
  stationActionText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#333',
    marginLeft: 8,
  },
  controls: {
    position: 'absolute',
    right: 16,
    bottom: 200,
  },
  controlButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#FFF',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
});

export default MetroMapScreen;
