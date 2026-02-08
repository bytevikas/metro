// Route Planner Screen
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { MaterialCommunityIcons as Icon } from '@expo/vector-icons';
import RouteCard from '../components/RouteCard';
import MetroMap from '../components/MetroMap';
import { getDetailedRoute, getAlternativeRoutes } from '../services/RouteService';
import { calculateFare, calculateSavings } from '../services/FareService';
import { saveRecentSearch, saveRoute } from '../services/DatabaseService';
import { getUserPreferences } from '../services/DatabaseService';

const RoutePlannerScreen = ({ route, navigation }) => {
  const { fromStation, toStation } = route.params;
  const [routes, setRoutes] = useState([]);
  const [selectedRoute, setSelectedRoute] = useState(null);
  const [fare, setFare] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showMap, setShowMap] = useState(false);
  const [preferences, setPreferences] = useState({});

  useEffect(() => {
    loadRoute();
  }, [fromStation, toStation]);

  const loadRoute = async () => {
    setLoading(true);
    
    // Get user preferences
    const prefs = await getUserPreferences();
    setPreferences(prefs);
    
    // Find routes
    const alternativeRoutes = getAlternativeRoutes(fromStation.id, toStation.id);
    setRoutes(alternativeRoutes);
    
    if (alternativeRoutes.length > 0) {
      const mainRoute = alternativeRoutes[0];
      setSelectedRoute(mainRoute);
      
      // Calculate fare
      const fareInfo = calculateFare(mainRoute, {
        useSmartCard: prefs.useSmartCard,
      });
      setFare(fareInfo);
      
      // Save to recent searches
      await saveRecentSearch(fromStation, toStation);
    }
    
    setLoading(false);
  };

  const handleRouteSelect = (routeItem) => {
    setSelectedRoute(routeItem);
    const fareInfo = calculateFare(routeItem, {
      useSmartCard: preferences.useSmartCard,
    });
    setFare(fareInfo);
  };

  const handleStartJourney = () => {
    navigation.navigate('LiveTracking', {
      route: selectedRoute,
      fromStation,
      toStation,
    });
  };

  const handleSaveRoute = async () => {
    await saveRoute(selectedRoute);
    // Show toast or feedback
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#0066B3" />
        <Text style={styles.loadingText}>Finding best routes...</Text>
      </View>
    );
  }

  if (routes.length === 0) {
    return (
      <View style={styles.errorContainer}>
        <Icon name="alert-circle-outline" size={60} color="#999" />
        <Text style={styles.errorTitle}>No Route Found</Text>
        <Text style={styles.errorText}>
          Unable to find a route between these stations.
        </Text>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.backButtonText}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Icon name="arrow-left" size={24} color="#333" />
        </TouchableOpacity>
        <View style={styles.headerInfo}>
          <Text style={styles.headerTitle}>Route Details</Text>
          <Text style={styles.headerSubtitle}>
            {fromStation.name} → {toStation.name}
          </Text>
        </View>
        <TouchableOpacity onPress={handleSaveRoute}>
          <Icon name="heart-outline" size={24} color="#333" />
        </TouchableOpacity>
      </View>

      <View style={styles.toggleContainer}>
        <TouchableOpacity
          style={[styles.toggleButton, !showMap && styles.toggleButtonActive]}
          onPress={() => setShowMap(false)}
        >
          <Icon name="format-list-bulleted" size={20} color={!showMap ? '#FFF' : '#666'} />
          <Text style={[styles.toggleText, !showMap && styles.toggleTextActive]}>
            List
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.toggleButton, showMap && styles.toggleButtonActive]}
          onPress={() => setShowMap(true)}
        >
          <Icon name="map" size={20} color={showMap ? '#FFF' : '#666'} />
          <Text style={[styles.toggleText, showMap && styles.toggleTextActive]}>
            Map
          </Text>
        </TouchableOpacity>
      </View>

      {showMap ? (
        <View style={styles.mapContainer}>
          <MetroMap route={selectedRoute} />
        </View>
      ) : (
        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          {routes.map((routeItem, index) => (
            <TouchableOpacity
              key={index}
              onPress={() => handleRouteSelect(routeItem)}
            >
              <View style={[
                styles.routeWrapper,
                selectedRoute === routeItem && styles.routeWrapperSelected,
              ]}>
                {routeItem.type && (
                  <View style={styles.routeTypeTag}>
                    <Text style={styles.routeTypeText}>
                      {routeItem.type === 'fastest' ? '🚀 Fastest' : '🔄 Min Interchange'}
                    </Text>
                  </View>
                )}
                <RouteCard
                  route={routeItem}
                  fare={selectedRoute === routeItem ? fare : null}
                  showDetails={selectedRoute === routeItem}
                />
              </View>
            </TouchableOpacity>
          ))}

          {fare && (
            <View style={styles.fareDetails}>
              <Text style={styles.fareTitle}>Fare Breakdown</Text>
              <View style={styles.fareRow}>
                <Text style={styles.fareLabel}>Base Fare</Text>
                <Text style={styles.fareValue}>₹{fare.baseFare}</Text>
              </View>
              {fare.discount > 0 && (
                <View style={styles.fareRow}>
                  <Text style={styles.fareLabel}>Smart Card Discount</Text>
                  <Text style={[styles.fareValue, styles.discountText]}>
                    -₹{fare.discount}
                  </Text>
                </View>
              )}
              <View style={[styles.fareRow, styles.fareTotal]}>
                <Text style={styles.fareTotalLabel}>Total Fare</Text>
                <Text style={styles.fareTotalValue}>₹{fare.finalFare}</Text>
              </View>
            </View>
          )}

          <View style={styles.tipsCard}>
            <Icon name="lightbulb-outline" size={20} color="#FFC107" />
            <Text style={styles.tipsText}>
              Use Smart Card for 10% discount on all journeys!
            </Text>
          </View>

          <View style={styles.bottomPadding} />
        </ScrollView>
      )}

      <View style={styles.footer}>
        <TouchableOpacity
          style={styles.startButton}
          onPress={handleStartJourney}
        >
          <Icon name="navigation" size={20} color="#FFF" />
          <Text style={styles.startButtonText}>Start Journey</Text>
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
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F5F5F5',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#666',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F5F5F5',
    padding: 20,
  },
  errorTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#333',
    marginTop: 16,
  },
  errorText: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    marginTop: 8,
  },
  backButton: {
    marginTop: 24,
    paddingHorizontal: 24,
    paddingVertical: 12,
    backgroundColor: '#0066B3',
    borderRadius: 8,
  },
  backButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '600',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    paddingTop: 50,
    backgroundColor: '#FFF',
  },
  headerInfo: {
    flex: 1,
    marginLeft: 16,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
  },
  headerSubtitle: {
    fontSize: 13,
    color: '#666',
    marginTop: 2,
  },
  toggleContainer: {
    flexDirection: 'row',
    backgroundColor: '#E0E0E0',
    margin: 16,
    borderRadius: 10,
    padding: 4,
  },
  toggleButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRadius: 8,
  },
  toggleButtonActive: {
    backgroundColor: '#0066B3',
  },
  toggleText: {
    marginLeft: 6,
    fontSize: 14,
    fontWeight: '500',
    color: '#666',
  },
  toggleTextActive: {
    color: '#FFF',
  },
  mapContainer: {
    flex: 1,
    margin: 16,
    borderRadius: 16,
    overflow: 'hidden',
  },
  content: {
    flex: 1,
    paddingHorizontal: 16,
  },
  routeWrapper: {
    marginBottom: 8,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  routeWrapperSelected: {
    borderColor: '#0066B3',
  },
  routeTypeTag: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: '#E3F2FD',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    zIndex: 10,
  },
  routeTypeText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#1976D2',
  },
  fareDetails: {
    backgroundColor: '#FFF',
    borderRadius: 16,
    padding: 16,
    marginTop: 8,
  },
  fareTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 12,
  },
  fareRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
  },
  fareLabel: {
    fontSize: 14,
    color: '#666',
  },
  fareValue: {
    fontSize: 14,
    color: '#333',
    fontWeight: '500',
  },
  discountText: {
    color: '#4CAF50',
  },
  fareTotal: {
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
    marginTop: 8,
    paddingTop: 12,
  },
  fareTotalLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  fareTotalValue: {
    fontSize: 20,
    fontWeight: '700',
    color: '#0066B3',
  },
  tipsCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFDE7',
    borderRadius: 12,
    padding: 12,
    marginTop: 12,
  },
  tipsText: {
    flex: 1,
    marginLeft: 10,
    fontSize: 13,
    color: '#666',
  },
  bottomPadding: {
    height: 100,
  },
  footer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#FFF',
    padding: 16,
    paddingBottom: 30,
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
  },
  startButton: {
    backgroundColor: '#4CAF50',
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
  },
  startButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
});

export default RoutePlannerScreen;
