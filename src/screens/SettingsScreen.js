// Settings Screen
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Switch,
  Alert,
} from 'react-native';
import { MaterialCommunityIcons as Icon } from '@expo/vector-icons';
import {
  getUserPreferences,
  saveUserPreferences,
  clearRecentSearches,
  clearJourneyHistory,
} from '../services/DatabaseService';
import {
  getSubscribedLines,
  subscribeToLineAlerts,
  unsubscribeFromLineAlerts,
} from '../services/NotificationService';
import { METRO_LINES, LINE_COLORS } from '../data/metroLines';

const SettingsScreen = ({ navigation }) => {
  const [preferences, setPreferences] = useState({
    useSmartCard: true,
    notifications: true,
    darkMode: false,
    language: 'en',
    autoPlayMusic: false,
  });
  const [subscribedLines, setSubscribedLines] = useState([]);

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    const prefs = await getUserPreferences();
    setPreferences(prefs);
    
    const lines = await getSubscribedLines();
    setSubscribedLines(lines);
  };

  const updatePreference = async (key, value) => {
    const updated = { ...preferences, [key]: value };
    setPreferences(updated);
    await saveUserPreferences(updated);
  };

  const toggleLineSubscription = async (lineId) => {
    if (subscribedLines.includes(lineId)) {
      await unsubscribeFromLineAlerts(lineId);
      setSubscribedLines(subscribedLines.filter(l => l !== lineId));
    } else {
      await subscribeToLineAlerts(lineId);
      setSubscribedLines([...subscribedLines, lineId]);
    }
  };

  const handleClearSearches = () => {
    Alert.alert(
      'Clear Recent Searches',
      'Are you sure you want to clear all recent searches?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear',
          style: 'destructive',
          onPress: async () => {
            await clearRecentSearches();
            Alert.alert('Done', 'Recent searches cleared');
          },
        },
      ]
    );
  };

  const handleClearHistory = () => {
    Alert.alert(
      'Clear Journey History',
      'Are you sure you want to clear all journey history?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear',
          style: 'destructive',
          onPress: async () => {
            await clearJourneyHistory();
            Alert.alert('Done', 'Journey history cleared');
          },
        },
      ]
    );
  };

  const SettingItem = ({ icon, title, subtitle, value, onValueChange, type = 'switch' }) => (
    <View style={styles.settingItem}>
      <View style={styles.settingIcon}>
        <Icon name={icon} size={22} color="#666" />
      </View>
      <View style={styles.settingInfo}>
        <Text style={styles.settingTitle}>{title}</Text>
        {subtitle && <Text style={styles.settingSubtitle}>{subtitle}</Text>}
      </View>
      {type === 'switch' && (
        <Switch
          value={value}
          onValueChange={onValueChange}
          trackColor={{ false: '#E0E0E0', true: '#81C784' }}
          thumbColor={value ? '#4CAF50' : '#FFF'}
        />
      )}
      {type === 'arrow' && (
        <Icon name="chevron-right" size={24} color="#CCC" />
      )}
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Icon name="arrow-left" size={24} color="#333" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Settings</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>General</Text>
          
          <SettingItem
            icon="credit-card"
            title="Smart Card User"
            subtitle="Apply 10% discount on fare calculations"
            value={preferences.useSmartCard}
            onValueChange={(v) => updatePreference('useSmartCard', v)}
          />
          
          <SettingItem
            icon="bell-outline"
            title="Notifications"
            subtitle="Journey alerts and metro updates"
            value={preferences.notifications}
            onValueChange={(v) => updatePreference('notifications', v)}
          />
          
          <SettingItem
            icon="music"
            title="Auto-play Music"
            subtitle="Start music when journey begins"
            value={preferences.autoPlayMusic}
            onValueChange={(v) => updatePreference('autoPlayMusic', v)}
          />
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Line Alerts</Text>
          <Text style={styles.sectionSubtitle}>
            Subscribe to get alerts for specific metro lines
          </Text>
          
          <View style={styles.linesGrid}>
            {Object.values(METRO_LINES).map((line) => (
              <TouchableOpacity
                key={line.id}
                style={[
                  styles.lineItem,
                  subscribedLines.includes(line.id) && styles.lineItemActive,
                ]}
                onPress={() => toggleLineSubscription(line.id)}
              >
                <View style={[styles.lineColor, { backgroundColor: line.color }]} />
                <Text style={styles.lineName}>{line.name}</Text>
                {subscribedLines.includes(line.id) && (
                  <Icon name="check-circle" size={18} color="#4CAF50" />
                )}
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Data</Text>
          
          <TouchableOpacity style={styles.settingItem} onPress={handleClearSearches}>
            <View style={styles.settingIcon}>
              <Icon name="history" size={22} color="#666" />
            </View>
            <View style={styles.settingInfo}>
              <Text style={styles.settingTitle}>Clear Recent Searches</Text>
            </View>
            <Icon name="chevron-right" size={24} color="#CCC" />
          </TouchableOpacity>
          
          <TouchableOpacity style={styles.settingItem} onPress={handleClearHistory}>
            <View style={styles.settingIcon}>
              <Icon name="delete-outline" size={22} color="#666" />
            </View>
            <View style={styles.settingInfo}>
              <Text style={styles.settingTitle}>Clear Journey History</Text>
            </View>
            <Icon name="chevron-right" size={24} color="#CCC" />
          </TouchableOpacity>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>About</Text>
          
          <View style={styles.settingItem}>
            <View style={styles.settingIcon}>
              <Icon name="information-outline" size={22} color="#666" />
            </View>
            <View style={styles.settingInfo}>
              <Text style={styles.settingTitle}>Version</Text>
              <Text style={styles.settingSubtitle}>1.0.0</Text>
            </View>
          </View>
          
          <TouchableOpacity style={styles.settingItem}>
            <View style={styles.settingIcon}>
              <Icon name="file-document-outline" size={22} color="#666" />
            </View>
            <View style={styles.settingInfo}>
              <Text style={styles.settingTitle}>Terms of Service</Text>
            </View>
            <Icon name="chevron-right" size={24} color="#CCC" />
          </TouchableOpacity>
          
          <TouchableOpacity style={styles.settingItem}>
            <View style={styles.settingIcon}>
              <Icon name="shield-check-outline" size={22} color="#666" />
            </View>
            <View style={styles.settingInfo}>
              <Text style={styles.settingTitle}>Privacy Policy</Text>
            </View>
            <Icon name="chevron-right" size={24} color="#CCC" />
          </TouchableOpacity>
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
  content: {
    flex: 1,
  },
  section: {
    backgroundColor: '#FFF',
    marginTop: 16,
    paddingVertical: 8,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
    paddingHorizontal: 16,
    paddingVertical: 12,
    textTransform: 'uppercase',
  },
  sectionSubtitle: {
    fontSize: 12,
    color: '#999',
    paddingHorizontal: 16,
    marginBottom: 12,
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#F5F5F5',
  },
  settingIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F5F5F5',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  settingInfo: {
    flex: 1,
  },
  settingTitle: {
    fontSize: 15,
    color: '#333',
    fontWeight: '500',
  },
  settingSubtitle: {
    fontSize: 12,
    color: '#999',
    marginTop: 2,
  },
  linesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 12,
  },
  lineItem: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '48%',
    margin: '1%',
    backgroundColor: '#F5F5F5',
    padding: 12,
    borderRadius: 10,
  },
  lineItemActive: {
    backgroundColor: '#E8F5E9',
    borderWidth: 1,
    borderColor: '#4CAF50',
  },
  lineColor: {
    width: 14,
    height: 14,
    borderRadius: 7,
    marginRight: 8,
  },
  lineName: {
    flex: 1,
    fontSize: 13,
    color: '#333',
    fontWeight: '500',
  },
  bottomPadding: {
    height: 40,
  },
});

export default SettingsScreen;
