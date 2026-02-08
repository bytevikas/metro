// Live Tracking Screen
import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
  Dimensions,
} from 'react-native';
import { MaterialCommunityIcons as Icon } from '@expo/vector-icons';
import MetroMap from '../components/MetroMap';
import MiniPlayer from '../components/MiniPlayer';
import {
  startLocationTracking,
  stopLocationTracking,
  MetroSimulator,
} from '../services/LocationService';
import {
  showStationApproachingNotification,
  showInterchangeNotification,
  showDestinationReachedNotification,
} from '../services/NotificationService';
import { saveJourneyHistory } from '../services/DatabaseService';
import { LINE_COLORS } from '../data/metroLines';

const { height } = Dimensions.get('window');

// Format time as human readable (e.g., "1h 18m" instead of "78")
const formatTime = (minutes) => {
  if (!minutes || minutes <= 0) return '0 min';
  const hours = Math.floor(minutes / 60);
  const mins = Math.round(minutes % 60);
  if (hours > 0 && mins > 0) return `${hours}h ${mins}m`;
  if (hours > 0) return `${hours}h`;
  return `${mins} min`;
};

const LiveTrackingScreen = ({ route, navigation }) => {
  const { route: journeyRoute, fromStation, toStation } = route.params || {};
  const [userLocation, setUserLocation] = useState(null);
  const [metroPosition, setMetroPosition] = useState(null);
  const [currentStationIndex, setCurrentStationIndex] = useState(0);
  const [isTracking, setIsTracking] = useState(false);
  const [isSimulating, setIsSimulating] = useState(false);
  const [journeyProgress, setJourneyProgress] = useState(0);
  const [showMusicPlayer, setShowMusicPlayer] = useState(false);
  
  const simulatorRef = useRef(null);
  const slideAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (journeyRoute) {
      startTracking();
    }
    
    return () => {
      stopTracking();
    };
  }, []);

  const startTracking = async () => {
    setIsTracking(true);
    
    // Start real location tracking
    startLocationTracking((location) => {
      setUserLocation(location);
    });
  };

  const stopTracking = () => {
    setIsTracking(false);
    stopLocationTracking();
    
    if (simulatorRef.current) {
      simulatorRef.current.stop();
    }
  };

  const startSimulation = () => {
    if (!journeyRoute) return;
    
    setIsSimulating(true);
    simulatorRef.current = new MetroSimulator(journeyRoute, 2);
    
    simulatorRef.current.start((update) => {
      if (update.type === 'moving') {
        setMetroPosition(update.position);
        setCurrentStationIndex(update.stationIndex);
        setJourneyProgress((update.stationIndex / journeyRoute.path.length) * 100);
        
        // Check for station approaching
        if (update.progress > 0.7 && update.progress < 0.75) {
          showStationApproachingNotification(update.nextStation.name, 1);
        }
        
        // Check for interchange
        const currentSegment = journeyRoute.segments?.find(
          s => s.stations.some(st => st.id === update.currentStation.id)
        );
        const nextSegment = journeyRoute.segments?.find(
          s => s.stations.some(st => st.id === update.nextStation?.id)
        );
        
        if (currentSegment && nextSegment && currentSegment.line !== nextSegment.line) {
          if (update.progress > 0.9) {
            showInterchangeNotification(
              currentSegment.line?.toUpperCase() || '',
              nextSegment.line?.toUpperCase() || '',
              update.currentStation.name
            );
          }
        }
      } else if (update.type === 'complete') {
        setIsSimulating(false);
        showDestinationReachedNotification(update.station.name);
        
        // Save journey history
        saveJourneyHistory({
          from: fromStation,
          to: toStation,
          route: journeyRoute,
        });
      }
    });
  };

  const stopSimulation = () => {
    setIsSimulating(false);
    if (simulatorRef.current) {
      simulatorRef.current.stop();
    }
    setMetroPosition(null);
    setCurrentStationIndex(0);
    setJourneyProgress(0);
  };

  const toggleMusicPlayer = () => {
    setShowMusicPlayer(!showMusicPlayer);
    Animated.spring(slideAnim, {
      toValue: showMusicPlayer ? 0 : 1,
      useNativeDriver: true,
    }).start();
  };

  const currentStation = journeyRoute?.path[currentStationIndex]?.station;
  const nextStation = journeyRoute?.path[currentStationIndex + 1]?.station;
  const currentLine = journeyRoute?.segments?.find(
    s => s.stations.some(st => st.id === currentStation?.id)
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Icon name="arrow-left" size={24} color="#333" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Live Tracking</Text>
        <TouchableOpacity onPress={toggleMusicPlayer}>
          <Icon name="music" size={24} color="#333" />
        </TouchableOpacity>
      </View>

      <View style={styles.mapContainer}>
        <MetroMap
          route={journeyRoute}
          userLocation={userLocation}
          metroPosition={metroPosition}
        />
        
        {/* Progress overlay */}
        <View style={styles.progressOverlay}>
          <View style={styles.progressBar}>
            <View style={[styles.progressFill, { width: `${journeyProgress}%` }]} />
          </View>
          <Text style={styles.progressText}>
            {Math.round(journeyProgress)}% Complete
          </Text>
        </View>
      </View>

      <View style={styles.infoPanel}>
        {currentLine && (
          <View style={[styles.lineIndicator, { backgroundColor: currentLine.lineColor }]}>
            <Text style={styles.lineText}>{currentLine.line?.toUpperCase() || 'UNKNOWN'} LINE</Text>
          </View>
        )}

        <View style={styles.stationInfo}>
          <View style={styles.currentStationContainer}>
            <Icon name="map-marker" size={24} color="#4CAF50" />
            <View style={styles.stationDetails}>
              <Text style={styles.stationLabel}>Current Station</Text>
              <Text style={styles.stationName}>
                {currentStation?.name || 'Starting...'}
              </Text>
            </View>
          </View>

          <View style={styles.divider}>
            <Icon name="arrow-down" size={20} color="#999" />
          </View>

          <View style={styles.nextStationContainer}>
            <Icon name="flag" size={24} color="#F44336" />
            <View style={styles.stationDetails}>
              <Text style={styles.stationLabel}>Next Station</Text>
              <Text style={styles.stationName}>
                {nextStation?.name || toStation?.name || 'Destination'}
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.statsRow}>
          <View style={styles.statItem}>
            <Icon name="clock-outline" size={20} color="#666" />
            <Text style={styles.statValue}>
              {formatTime(journeyRoute?.estimatedTime - Math.round((journeyProgress / 100) * journeyRoute?.estimatedTime)) || '--'}
            </Text>
            <Text style={styles.statLabel}>remaining</Text>
          </View>
          <View style={styles.statItem}>
            <Icon name="train" size={20} color="#666" />
            <Text style={styles.statValue}>
              {journeyRoute?.totalStations - currentStationIndex || 0}
            </Text>
            <Text style={styles.statLabel}>stops left</Text>
          </View>
          <View style={styles.statItem}>
            <Icon name="swap-horizontal" size={20} color="#666" />
            <Text style={styles.statValue}>
              {journeyRoute?.interchanges || 0}
            </Text>
            <Text style={styles.statLabel}>changes</Text>
          </View>
        </View>

        <View style={styles.controlButtons}>
          {!isSimulating ? (
            <TouchableOpacity
              style={styles.startButton}
              onPress={startSimulation}
            >
              <Icon name="play" size={24} color="#FFF" />
              <Text style={styles.buttonText}>Start Simulation</Text>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity
              style={styles.stopButton}
              onPress={stopSimulation}
            >
              <Icon name="stop" size={24} color="#FFF" />
              <Text style={styles.buttonText}>Stop</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      {showMusicPlayer && (
        <MiniPlayer
          onExpand={() => navigation.navigate('MusicPlayer')}
          style={styles.miniPlayer}
        />
      )}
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
    margin: 16,
    borderRadius: 16,
    overflow: 'hidden',
  },
  progressOverlay: {
    position: 'absolute',
    top: 16,
    left: 16,
    right: 16,
    backgroundColor: 'rgba(255,255,255,0.95)',
    borderRadius: 12,
    padding: 12,
  },
  progressBar: {
    height: 6,
    backgroundColor: '#E0E0E0',
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#4CAF50',
    borderRadius: 3,
  },
  progressText: {
    textAlign: 'center',
    marginTop: 6,
    fontSize: 12,
    color: '#666',
    fontWeight: '500',
  },
  infoPanel: {
    backgroundColor: '#FFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    paddingBottom: 30,
  },
  lineIndicator: {
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    marginBottom: 16,
  },
  lineText: {
    color: '#FFF',
    fontSize: 12,
    fontWeight: '600',
  },
  stationInfo: {
    marginBottom: 16,
  },
  currentStationContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  nextStationContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  stationDetails: {
    marginLeft: 12,
  },
  stationLabel: {
    fontSize: 12,
    color: '#666',
  },
  stationName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginTop: 2,
  },
  divider: {
    alignItems: 'center',
    paddingVertical: 8,
    marginLeft: 2,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: 16,
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
    marginBottom: 16,
  },
  statItem: {
    alignItems: 'center',
  },
  statValue: {
    fontSize: 20,
    fontWeight: '700',
    color: '#333',
    marginTop: 4,
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
  },
  controlButtons: {
    flexDirection: 'row',
  },
  startButton: {
    flex: 1,
    backgroundColor: '#4CAF50',
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
  },
  stopButton: {
    flex: 1,
    backgroundColor: '#F44336',
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
  },
  buttonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  miniPlayer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
  },
});

export default LiveTrackingScreen;
