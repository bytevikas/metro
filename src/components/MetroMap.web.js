// Metro Map Component - Web Version (Fallback)
// react-native-maps doesn't support web, so we show a placeholder
import React from 'react';
import { View, StyleSheet, Text } from 'react-native';
import { MaterialCommunityIcons as Icon } from '@expo/vector-icons';

const MetroMap = ({ style }) => {
  return (
    <View style={[styles.container, style]}>
      <Icon name="map" size={64} color="#0066B3" />
      <Text style={styles.title}>Map View</Text>
      <Text style={styles.subtitle}>
        Interactive map is available on the mobile app
      </Text>
      <Text style={styles.hint}>
        Download Expo Go and scan the QR code to view maps
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F5F5F5',
    borderRadius: 12,
    padding: 24,
  },
  title: {
    fontSize: 24,
    fontWeight: '600',
    color: '#333',
    marginTop: 16,
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    marginTop: 8,
    textAlign: 'center',
  },
  hint: {
    fontSize: 14,
    color: '#999',
    marginTop: 16,
    textAlign: 'center',
    fontStyle: 'italic',
  },
});

export default MetroMap;
