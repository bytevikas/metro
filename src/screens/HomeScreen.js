// Home Screen - Main Dashboard
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  StatusBar,
  RefreshControl,
} from 'react-native';
import { MaterialCommunityIcons as Icon } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import StationSearch from '../components/StationSearch';
import { getRecentSearches, getFavoriteStations } from '../services/DatabaseService';
import { getNearestStation } from '../services/LocationService';
import { LINE_COLORS, METRO_LINES } from '../data/metroLines';

const HomeScreen = ({ navigation }) => {
  const [fromStation, setFromStation] = useState(null);
  const [toStation, setToStation] = useState(null);
  const [recentSearches, setRecentSearches] = useState([]);
  const [favorites, setFavorites] = useState([]);
  const [nearestStation, setNearestStation] = useState(null);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const [recent, favs, nearest] = await Promise.all([
      getRecentSearches(),
      getFavoriteStations(),
      getNearestStation(),
    ]);
    setRecentSearches(recent);
    setFavorites(favs);
    setNearestStation(nearest);
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  const handleSearch = () => {
    if (fromStation && toStation) {
      navigation.navigate('RoutePlanner', { fromStation, toStation });
    }
  };

  const swapStations = () => {
    const temp = fromStation;
    setFromStation(toStation);
    setToStation(temp);
  };

  const handleRecentSearch = (search) => {
    setFromStation(search.from);
    setToStation(search.to);
  };

  const handleNearbyPress = () => {
    if (nearestStation) {
      setFromStation(nearestStation);
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      
      <LinearGradient
        colors={['#0066B3', '#004080']}
        style={styles.header}
      >
        <View style={styles.headerContent}>
          <Text style={styles.headerTitle}>Delhi Metro</Text>
          <Text style={styles.headerSubtitle}>Plan your journey</Text>
        </View>
        
        <View style={styles.searchCard}>
          <StationSearch
            label="From"
            placeholder="Select departure station"
            value={fromStation}
            onSelect={setFromStation}
          />
          
          <TouchableOpacity style={styles.swapButton} onPress={swapStations}>
            <Icon name="swap-vertical" size={24} color="#0066B3" />
          </TouchableOpacity>
          
          <StationSearch
            label="To"
            placeholder="Select destination station"
            value={toStation}
            onSelect={setToStation}
          />
          
          <TouchableOpacity
            style={[
              styles.searchButton,
              (!fromStation || !toStation) && styles.searchButtonDisabled,
            ]}
            onPress={handleSearch}
            disabled={!fromStation || !toStation}
          >
            <Icon name="magnify" size={20} color="#FFF" />
            <Text style={styles.searchButtonText}>Find Route</Text>
          </TouchableOpacity>
        </View>
      </LinearGradient>

      <ScrollView
        style={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {nearestStation && (
          <TouchableOpacity style={styles.nearbyCard} onPress={handleNearbyPress}>
            <View style={styles.nearbyIcon}>
              <Icon name="crosshairs-gps" size={24} color="#4CAF50" />
            </View>
            <View style={styles.nearbyInfo}>
              <Text style={styles.nearbyLabel}>Nearest Station</Text>
              <Text style={styles.nearbyStation}>{nearestStation.name}</Text>
              <Text style={styles.nearbyDistance}>
                {(nearestStation.distance * 1000).toFixed(0)}m away
              </Text>
            </View>
            <Icon name="chevron-right" size={24} color="#999" />
          </TouchableOpacity>
        )}

        <View style={styles.quickActions}>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => navigation.navigate('LiveTracking')}
          >
            <View style={[styles.actionIcon, { backgroundColor: '#E3F2FD' }]}>
              <Icon name="train" size={24} color="#1976D2" />
            </View>
            <Text style={styles.actionText}>Live Track</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => navigation.navigate('MetroMap')}
          >
            <View style={[styles.actionIcon, { backgroundColor: '#E8F5E9' }]}>
              <Icon name="map" size={24} color="#388E3C" />
            </View>
            <Text style={styles.actionText}>Metro Map</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => navigation.navigate('MusicPlayer')}
          >
            <View style={[styles.actionIcon, { backgroundColor: '#FCE4EC' }]}>
              <Icon name="music" size={24} color="#C2185B" />
            </View>
            <Text style={styles.actionText}>Music</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => navigation.navigate('Settings')}
          >
            <View style={[styles.actionIcon, { backgroundColor: '#FFF3E0' }]}>
              <Icon name="cog" size={24} color="#F57C00" />
            </View>
            <Text style={styles.actionText}>Settings</Text>
          </TouchableOpacity>
        </View>

        {recentSearches.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Recent Searches</Text>
            {recentSearches.slice(0, 3).map((search) => (
              <TouchableOpacity
                key={search.id}
                style={styles.recentItem}
                onPress={() => handleRecentSearch(search)}
              >
                <Icon name="history" size={20} color="#666" />
                <View style={styles.recentInfo}>
                  <Text style={styles.recentRoute}>
                    {search.from.name} → {search.to.name}
                  </Text>
                </View>
                <Icon name="chevron-right" size={20} color="#999" />
              </TouchableOpacity>
            ))}
          </View>
        )}

        {favorites.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Favorite Stations</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {favorites.map((station) => (
                <TouchableOpacity
                  key={station.id}
                  style={styles.favoriteCard}
                  onPress={() => setFromStation(station)}
                >
                  <Icon name="star" size={20} color="#FFC107" />
                  <Text style={styles.favoriteName}>{station.name}</Text>
                  <View style={styles.favoriteLines}>
                    {station.lines?.slice(0, 2).map((line) => (
                      <View
                        key={line}
                        style={[styles.lineIndicator, { backgroundColor: LINE_COLORS[line] }]}
                      />
                    ))}
                  </View>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        )}

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Metro Lines</Text>
          <View style={styles.linesGrid}>
            {Object.values(METRO_LINES).map((line) => (
              <TouchableOpacity
                key={line.id}
                style={styles.lineCard}
                onPress={() => navigation.navigate('LineDetails', { lineId: line.id })}
              >
                <View style={[styles.lineColor, { backgroundColor: line.color }]} />
                <Text style={styles.lineName}>{line.name}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={styles.bottomPadding} />
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  header: {
    paddingTop: 50,
    paddingBottom: 100,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  headerContent: {
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: '#FFF',
  },
  headerSubtitle: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.8)',
    marginTop: 4,
  },
  searchCard: {
    backgroundColor: '#FFF',
    marginHorizontal: 16,
    borderRadius: 16,
    padding: 16,
    marginTop: -20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 8,
  },
  swapButton: {
    position: 'absolute',
    right: 20,
    top: 55,
    backgroundColor: '#F5F5F5',
    borderRadius: 20,
    padding: 8,
    zIndex: 10,
  },
  searchButton: {
    backgroundColor: '#0066B3',
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    marginTop: 8,
  },
  searchButtonDisabled: {
    backgroundColor: '#B0BEC5',
  },
  searchButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  content: {
    flex: 1,
    marginTop: -60,
    paddingTop: 70,
  },
  nearbyCard: {
    backgroundColor: '#FFF',
    marginHorizontal: 16,
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  nearbyIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#E8F5E9',
    justifyContent: 'center',
    alignItems: 'center',
  },
  nearbyInfo: {
    flex: 1,
    marginLeft: 12,
  },
  nearbyLabel: {
    fontSize: 12,
    color: '#666',
  },
  nearbyStation: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  nearbyDistance: {
    fontSize: 12,
    color: '#4CAF50',
    marginTop: 2,
  },
  quickActions: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingHorizontal: 16,
    marginBottom: 20,
  },
  actionButton: {
    alignItems: 'center',
  },
  actionIcon: {
    width: 56,
    height: 56,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  actionText: {
    fontSize: 12,
    color: '#666',
    fontWeight: '500',
  },
  section: {
    marginBottom: 20,
    paddingHorizontal: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 12,
  },
  recentItem: {
    backgroundColor: '#FFF',
    borderRadius: 12,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  recentInfo: {
    flex: 1,
    marginLeft: 12,
  },
  recentRoute: {
    fontSize: 14,
    color: '#333',
    fontWeight: '500',
  },
  favoriteCard: {
    backgroundColor: '#FFF',
    borderRadius: 12,
    padding: 12,
    marginRight: 12,
    width: 140,
    alignItems: 'center',
  },
  favoriteName: {
    fontSize: 14,
    fontWeight: '500',
    color: '#333',
    marginTop: 8,
    textAlign: 'center',
  },
  favoriteLines: {
    flexDirection: 'row',
    marginTop: 8,
  },
  lineIndicator: {
    width: 20,
    height: 4,
    borderRadius: 2,
    marginHorizontal: 2,
  },
  linesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -4,
  },
  lineCard: {
    backgroundColor: '#FFF',
    borderRadius: 12,
    padding: 12,
    width: '47%',
    marginHorizontal: '1.5%',
    marginBottom: 8,
    flexDirection: 'row',
    alignItems: 'center',
  },
  lineColor: {
    width: 16,
    height: 16,
    borderRadius: 8,
    marginRight: 10,
  },
  lineName: {
    fontSize: 14,
    color: '#333',
    fontWeight: '500',
  },
  bottomPadding: {
    height: 100,
  },
});

export default HomeScreen;
