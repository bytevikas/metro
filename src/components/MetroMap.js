// Metro Map Component with Live Tracking
// Using OpenStreetMap (FREE) instead of Google Maps
import React, { useRef, useEffect, useState } from 'react';
import { View, StyleSheet, Dimensions, Platform, Text } from 'react-native';
import { MaterialCommunityIcons as Icon } from '@expo/vector-icons';
import { LINE_COLORS } from '../data/metroLines';
import { LINE_STATIONS } from '../data/stations';

// Conditionally import react-native-maps (not supported on web)
let MapView, Marker, Polyline, Circle, UrlTile;
if (Platform.OS !== 'web') {
  const Maps = require('react-native-maps');
  MapView = Maps.default;
  Marker = Maps.Marker;
  Polyline = Maps.Polyline;
  Circle = Maps.Circle;
  UrlTile = Maps.UrlTile;
}

const { width, height } = Dimensions.get('window');
const ASPECT_RATIO = width / height;
const LATITUDE_DELTA = 0.15;
const LONGITUDE_DELTA = LATITUDE_DELTA * ASPECT_RATIO;

// OpenStreetMap tile URL (FREE)
const OSM_TILE_URL = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';
// Alternative free tile providers:
// const CARTO_LIGHT = 'https://cartodb-basemaps-a.global.ssl.fastly.net/light_all/{z}/{x}/{y}.png';
// const CARTO_DARK = 'https://cartodb-basemaps-a.global.ssl.fastly.net/dark_all/{z}/{x}/{y}.png';

// Delhi center coordinates
const DELHI_CENTER = {
  latitude: 28.6139,
  longitude: 77.2090,
};

const MetroMap = ({
  route,
  userLocation,
  metroPosition,
  showAllLines = false,
  selectedStation,
  onStationPress,
  style,
}) => {
  const mapRef = useRef(null);
  const [region, setRegion] = useState({
    ...DELHI_CENTER,
    latitudeDelta: LATITUDE_DELTA,
    longitudeDelta: LONGITUDE_DELTA,
  });

  // Fit map to route when route changes
  useEffect(() => {
    if (route && mapRef.current) {
      const coordinates = route.path.map((p) => ({
        latitude: p.station.lat,
        longitude: p.station.lng,
      }));
      
      mapRef.current.fitToCoordinates(coordinates, {
        edgePadding: { top: 100, right: 50, bottom: 100, left: 50 },
        animated: true,
      });
    }
  }, [route]);

  // Center on user location
  useEffect(() => {
    if (userLocation && mapRef.current) {
      mapRef.current.animateToRegion({
        latitude: userLocation.latitude,
        longitude: userLocation.longitude,
        latitudeDelta: 0.02,
        longitudeDelta: 0.02 * ASPECT_RATIO,
      });
    }
  }, [userLocation]);

  // Render polylines for all metro lines
  const renderAllLines = () => {
    return Object.entries(LINE_STATIONS).map(([lineId, stations]) => {
      const coordinates = stations.map((s) => ({
        latitude: s.lat,
        longitude: s.lng,
      }));

      return (
        <Polyline
          key={lineId}
          coordinates={coordinates}
          strokeColor={LINE_COLORS[lineId] || '#666'}
          strokeWidth={4}
          lineDashPattern={lineId.includes('branch') ? [10, 5] : null}
        />
      );
    });
  };

  // Render route polyline
  const renderRoute = () => {
    if (!route) return null;

    return route.segments?.map((segment, index) => {
      const coordinates = segment.stations.map((s) => ({
        latitude: s.lat,
        longitude: s.lng,
      }));

      return (
        <Polyline
          key={index}
          coordinates={coordinates}
          strokeColor={segment.lineColor}
          strokeWidth={6}
          lineCap="round"
          lineJoin="round"
        />
      );
    });
  };

  // Render station markers for route
  const renderStationMarkers = () => {
    if (!route) return null;

    return route.path.map((node, index) => {
      const isStart = index === 0;
      const isEnd = index === route.path.length - 1;
      const isInterchange = node.station.lines?.length > 1;

      return (
        <Marker
          key={node.stationId}
          coordinate={{
            latitude: node.station.lat,
            longitude: node.station.lng,
          }}
          onPress={() => onStationPress?.(node.station)}
          anchor={{ x: 0.5, y: 0.5 }}
        >
          <View
            style={[
              styles.stationMarker,
              isStart && styles.startMarker,
              isEnd && styles.endMarker,
              isInterchange && styles.interchangeMarker,
            ]}
          >
            {isStart ? (
              <Icon name="ray-start" size={16} color="#FFF" />
            ) : isEnd ? (
              <Icon name="flag-checkered" size={16} color="#FFF" />
            ) : isInterchange ? (
              <Icon name="swap-horizontal" size={14} color="#FFF" />
            ) : (
              <View style={styles.dotMarker} />
            )}
          </View>
        </Marker>
      );
    });
  };

  // Render user location marker
  const renderUserLocation = () => {
    if (!userLocation) return null;

    return (
      <>
        <Circle
          center={userLocation}
          radius={userLocation.accuracy || 50}
          strokeColor="rgba(66, 133, 244, 0.3)"
          fillColor="rgba(66, 133, 244, 0.1)"
        />
        <Marker
          coordinate={userLocation}
          anchor={{ x: 0.5, y: 0.5 }}
        >
          <View style={styles.userMarker}>
            <View style={styles.userMarkerDot} />
          </View>
        </Marker>
      </>
    );
  };

  // Render metro position (live tracking)
  const renderMetroPosition = () => {
    if (!metroPosition) return null;

    return (
      <Marker
        coordinate={metroPosition}
        anchor={{ x: 0.5, y: 0.5 }}
      >
        <View style={styles.metroMarker}>
          <Icon name="train" size={24} color="#FFF" />
        </View>
      </Marker>
    );
  };

  // Render selected station
  const renderSelectedStation = () => {
    if (!selectedStation) return null;

    return (
      <Marker
        coordinate={{
          latitude: selectedStation.lat,
          longitude: selectedStation.lng,
        }}
      >
        <View style={styles.selectedMarker}>
          <Icon name="map-marker" size={40} color="#E91E63" />
        </View>
      </Marker>
    );
  };

  // Web fallback - react-native-maps doesn't support web
  if (Platform.OS === 'web') {
    return (
      <View style={[styles.container, style, styles.webFallback]}>
        <Icon name="map" size={64} color="#0066B3" />
        <Text style={styles.webFallbackText}>Map View</Text>
        <Text style={styles.webFallbackSubtext}>
          Interactive map available on mobile app
        </Text>
      </View>
    );
  }

  return (
    <View style={[styles.container, style]}>
      <MapView
        ref={mapRef}
        style={styles.map}
        // COMMENTED: Google Maps (Paid) - uncomment if you have API key
        // provider={PROVIDER_GOOGLE}
        initialRegion={region}
        showsUserLocation={false}
        showsMyLocationButton={false}
        showsCompass
        showsScale
        mapType="none" // Use 'none' for custom tiles
      >
        {/* FREE OpenStreetMap Tiles */}
        <UrlTile
          urlTemplate={OSM_TILE_URL}
          maximumZ={19}
          flipY={false}
        />
        {showAllLines && renderAllLines()}
        {renderRoute()}
        {renderStationMarkers()}
        {renderUserLocation()}
        {renderMetroPosition()}
        {renderSelectedStation()}
      </MapView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    overflow: 'hidden',
    borderRadius: 16,
  },
  map: {
    flex: 1,
  },
  stationMarker: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#666',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#FFF',
  },
  startMarker: {
    backgroundColor: '#4CAF50',
    width: 30,
    height: 30,
    borderRadius: 15,
  },
  endMarker: {
    backgroundColor: '#F44336',
    width: 30,
    height: 30,
    borderRadius: 15,
  },
  interchangeMarker: {
    backgroundColor: '#FF9800',
    width: 26,
    height: 26,
    borderRadius: 13,
  },
  dotMarker: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#FFF',
  },
  userMarker: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: 'rgba(66, 133, 244, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  userMarkerDot: {
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: '#4285F4',
    borderWidth: 2,
    borderColor: '#FFF',
  },
  metroMarker: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#0066B3',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: '#FFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 5,
  },
  selectedMarker: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  webFallback: {
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F5F5F5',
  },
  webFallbackText: {
    fontSize: 20,
    fontWeight: '600',
    color: '#333',
    marginTop: 16,
  },
  webFallbackSubtext: {
    fontSize: 14,
    color: '#666',
    marginTop: 8,
    textAlign: 'center',
  },
});

export default MetroMap;
