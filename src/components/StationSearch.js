// Station Search Component with Autocomplete
import React, { useState, useCallback, useEffect } from 'react';
import {
  View,
  TextInput,
  FlatList,
  TouchableOpacity,
  Text,
  StyleSheet,
  Modal,
} from 'react-native';
import { MaterialCommunityIcons as Icon } from '@expo/vector-icons';
import { searchStations, getAllStationsArray } from '../data/stations';
import { LINE_COLORS } from '../data/metroLines';
import { addFavoriteStation, removeFavoriteStation, isFavoriteStation } from '../services/DatabaseService';

const StationSearch = ({
  placeholder = 'Search station...',
  onSelect,
  value,
  label,
  style,
}) => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [favorites, setFavorites] = useState({});

  const checkFavorite = async (stationId) => {
    const isFav = await isFavoriteStation(stationId);
    setFavorites(prev => ({ ...prev, [stationId]: isFav }));
  };

  const toggleFavorite = async (station, e) => {
    e.stopPropagation();
    if (favorites[station.id]) {
      await removeFavoriteStation(station.id);
      setFavorites(prev => ({ ...prev, [station.id]: false }));
    } else {
      await addFavoriteStation(station);
      setFavorites(prev => ({ ...prev, [station.id]: true }));
    }
  };

  const handleSearch = useCallback((text) => {
    setQuery(text);
    if (text.length >= 2) {
      const filtered = searchStations(text);
      setResults(filtered.slice(0, 15));
    } else {
      setResults([]);
    }
  }, []);

  const handleSelect = (station) => {
    onSelect?.(station);
    setModalVisible(false);
    setQuery('');
    setResults([]);
  };

  const openModal = () => {
    setModalVisible(true);
    setResults(getAllStationsArray().slice(0, 20));
  };

  const renderStation = ({ item }) => {
    // Check favorite status when rendering
    if (favorites[item.id] === undefined) {
      checkFavorite(item.id);
    }
    
    return (
      <TouchableOpacity
        style={styles.stationItem}
        onPress={() => handleSelect(item)}
      >
        <View style={styles.stationInfo}>
          <Text style={styles.stationName}>{item.name}</Text>
          <Text style={styles.stationHindi}>{item.hindi}</Text>
          <View style={styles.lineIndicators}>
            {item.lines.map((line) => (
              <View
                key={line}
                style={[styles.lineTag, { backgroundColor: LINE_COLORS[line] || '#666' }]}
              >
                <Text style={styles.lineTagText}>{line?.toUpperCase() || ''}</Text>
              </View>
            ))}
          </View>
        </View>
        <TouchableOpacity 
          style={styles.favoriteButton} 
          onPress={(e) => toggleFavorite(item, e)}
        >
          <Icon 
            name={favorites[item.id] ? "star" : "star-outline"} 
            size={22} 
            color={favorites[item.id] ? "#FFC107" : "#999"} 
          />
        </TouchableOpacity>
      </TouchableOpacity>
    );
  };

  return (
    <View style={[styles.container, style]}>
      {label && <Text style={styles.label}>{label}</Text>}
      <TouchableOpacity style={styles.inputContainer} onPress={openModal}>
        <Icon name="magnify" size={20} color="#666" style={styles.searchIcon} />
        <Text style={[styles.inputText, !value && styles.placeholder]}>
          {value?.name || placeholder}
        </Text>
        {value && (
          <TouchableOpacity onPress={() => onSelect?.(null)} style={styles.clearButton}>
            <Icon name="close-circle" size={18} color="#999" />
          </TouchableOpacity>
        )}
      </TouchableOpacity>

      <Modal
        visible={modalVisible}
        animationType="slide"
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <TouchableOpacity onPress={() => setModalVisible(false)}>
              <Icon name="arrow-left" size={24} color="#333" />
            </TouchableOpacity>
            <Text style={styles.modalTitle}>{label || 'Select Station'}</Text>
          </View>

          <View style={styles.searchContainer}>
            <Icon name="magnify" size={20} color="#666" />
            <TextInput
              style={styles.searchInput}
              placeholder="Search by name..."
              value={query}
              onChangeText={handleSearch}
              autoFocus
            />
            {query.length > 0 && (
              <TouchableOpacity onPress={() => handleSearch('')}>
                <Icon name="close" size={20} color="#666" />
              </TouchableOpacity>
            )}
          </View>

          <FlatList
            data={results}
            renderItem={renderStation}
            keyExtractor={(item) => item.id}
            style={styles.resultsList}
            keyboardShouldPersistTaps="handled"
            ListEmptyComponent={
              <Text style={styles.emptyText}>
                {query.length >= 2 ? 'No stations found' : 'Type to search...'}
              </Text>
            }
          />
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 12,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 6,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F5F5F5',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 14,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  searchIcon: {
    marginRight: 8,
  },
  inputText: {
    flex: 1,
    fontSize: 16,
    color: '#333',
  },
  placeholder: {
    color: '#999',
  },
  clearButton: {
    padding: 4,
  },
  modalContainer: {
    flex: 1,
    backgroundColor: '#FFF',
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginLeft: 16,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F5F5F5',
    margin: 16,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    marginLeft: 8,
    color: '#333',
  },
  resultsList: {
    flex: 1,
  },
  stationItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  stationInfo: {
    flex: 1,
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
  lineIndicators: {
    flexDirection: 'row',
    marginTop: 6,
    flexWrap: 'wrap',
  },
  lineTag: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
    marginRight: 6,
    marginBottom: 4,
  },
  lineTagText: {
    fontSize: 10,
    fontWeight: '600',
    color: '#FFF',
  },
  emptyText: {
    textAlign: 'center',
    color: '#999',
    marginTop: 40,
    fontSize: 14,
  },
  favoriteButton: {
    padding: 8,
    marginLeft: 8,
  },
});

export default StationSearch;
