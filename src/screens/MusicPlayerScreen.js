// Music Player Screen (Expo compatible)
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  Image,
  Dimensions,
  ActivityIndicator,
} from 'react-native';
import { MaterialCommunityIcons as Icon } from '@expo/vector-icons';
import MusicService, { State } from '../services/MusicService';

const { width } = Dimensions.get('window');

const MusicPlayerScreen = ({ navigation }) => {
  const [tracks, setTracks] = useState([]);
  const [currentTrack, setCurrentTrack] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showQueue, setShowQueue] = useState(false);
  const [repeatMode, setRepeatMode] = useState(0);
  const [progress, setProgress] = useState({ position: 0, duration: 0 });
  const [playbackState, setPlaybackState] = useState(State.None);

  useEffect(() => {
    initPlayer();
    const interval = setInterval(updateProgress, 1000);
    return () => clearInterval(interval);
  }, []);

  const updateProgress = async () => {
    const prog = await MusicService.getProgress();
    setProgress(prog);
    const state = await MusicService.getPlaybackState();
    setPlaybackState(state);
    loadCurrentTrack();
  };

  const initPlayer = async () => {
    setLoading(true);
    await MusicService.setupPlayer();
    const musicFiles = await MusicService.getMusicFiles();
    setTracks(musicFiles);
    
    if (musicFiles.length > 0) {
      await MusicService.addTracks(musicFiles);
    }
    
    setLoading(false);
  };

  const loadCurrentTrack = async () => {
    const track = await MusicService.getCurrentTrack();
    setCurrentTrack(track);
  };

  const togglePlayPause = async () => {
    if (playbackState === State.Playing) {
      await MusicService.pause();
    } else {
      await MusicService.play();
    }
  };

  const handleSeek = async (value) => {
    await MusicService.seekTo(value);
  };

  const handleNext = async () => {
    await MusicService.skipToNext();
  };

  const handlePrevious = async () => {
    await MusicService.skipToPrevious();
  };

  const handleShuffle = async () => {
    await MusicService.shuffleQueue();
  };

  const handleRepeat = async () => {
    const mode = await MusicService.toggleRepeatMode();
    setRepeatMode(mode);
  };

  const handleTrackPress = async (track) => {
    await MusicService.playTrack(track.id);
    setShowQueue(false);
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const renderTrackItem = ({ item }) => (
    <TouchableOpacity
      style={[
        styles.trackItem,
        currentTrack?.id === item.id && styles.trackItemActive,
      ]}
      onPress={() => handleTrackPress(item)}
    >
      <View style={styles.trackArtwork}>
        {item.artwork ? (
          <Image source={{ uri: item.artwork }} style={styles.trackArtworkImage} />
        ) : (
          <Icon name="music" size={24} color="#666" />
        )}
      </View>
      <View style={styles.trackInfo}>
        <Text style={styles.trackTitle} numberOfLines={1}>
          {item.title}
        </Text>
        <Text style={styles.trackArtist} numberOfLines={1}>
          {item.artist}
        </Text>
      </View>
      {currentTrack?.id === item.id && playbackState === State.Playing && (
        <Icon name="volume-high" size={20} color="#0066B3" />
      )}
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#0066B3" />
        <Text style={styles.loadingText}>Loading music library...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Icon name="chevron-down" size={28} color="#333" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Now Playing</Text>
        <TouchableOpacity onPress={() => setShowQueue(!showQueue)}>
          <Icon name="playlist-music" size={24} color="#333" />
        </TouchableOpacity>
      </View>

      {showQueue ? (
        <View style={styles.queueContainer}>
          <Text style={styles.queueTitle}>Play Queue ({tracks.length} tracks)</Text>
          <FlatList
            data={tracks}
            renderItem={renderTrackItem}
            keyExtractor={(item) => item.id}
            showsVerticalScrollIndicator={false}
          />
        </View>
      ) : (
        <>
          <View style={styles.artworkContainer}>
            <View style={styles.artwork}>
              {currentTrack?.artwork ? (
                <Image
                  source={{ uri: currentTrack.artwork }}
                  style={styles.artworkImage}
                />
              ) : (
                <View style={styles.artworkPlaceholder}>
                  <Icon name="music" size={80} color="#CCC" />
                </View>
              )}
            </View>
          </View>

          <View style={styles.infoContainer}>
            <Text style={styles.trackTitleLarge} numberOfLines={1}>
              {currentTrack?.title || 'No Track Selected'}
            </Text>
            <Text style={styles.trackArtistLarge} numberOfLines={1}>
              {currentTrack?.artist || 'Select a track to play'}
            </Text>
          </View>

          <View style={styles.progressContainer}>
            <View style={styles.progressBarContainer}>
              <View 
                style={[
                  styles.progressBarFill, 
                  { width: `${progress.duration > 0 ? (progress.position / progress.duration) * 100 : 0}%` }
                ]} 
              />
            </View>
            <View style={styles.timeContainer}>
              <Text style={styles.timeText}>{formatTime(progress.position)}</Text>
              <Text style={styles.timeText}>{formatTime(progress.duration)}</Text>
            </View>
          </View>

          <View style={styles.controlsContainer}>
            <TouchableOpacity onPress={handleShuffle} style={styles.secondaryButton}>
              <Icon name="shuffle" size={24} color="#666" />
            </TouchableOpacity>

            <TouchableOpacity onPress={handlePrevious} style={styles.controlButton}>
              <Icon name="skip-previous" size={36} color="#333" />
            </TouchableOpacity>

            <TouchableOpacity onPress={togglePlayPause} style={styles.playButton}>
              <Icon
                name={playbackState === State.Playing ? 'pause' : 'play'}
                size={36}
                color="#FFF"
              />
            </TouchableOpacity>

            <TouchableOpacity onPress={handleNext} style={styles.controlButton}>
              <Icon name="skip-next" size={36} color="#333" />
            </TouchableOpacity>

            <TouchableOpacity onPress={handleRepeat} style={styles.secondaryButton}>
              <Icon
                name={repeatMode === 1 ? 'repeat-once' : 'repeat'}
                size={24}
                color={repeatMode > 0 ? '#0066B3' : '#666'}
              />
            </TouchableOpacity>
          </View>

          {tracks.length === 0 && (
            <View style={styles.emptyState}>
              <Icon name="music-off" size={48} color="#CCC" />
              <Text style={styles.emptyText}>No music files found</Text>
              <Text style={styles.emptySubtext}>
                Add music to your device's Music folder
              </Text>
            </View>
          )}
        </>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFF',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FFF',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#666',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    paddingTop: 50,
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  artworkContainer: {
    alignItems: 'center',
    marginTop: 20,
    marginBottom: 30,
  },
  artwork: {
    width: width - 80,
    height: width - 80,
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: '#F5F5F5',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 16,
    elevation: 10,
  },
  artworkImage: {
    width: '100%',
    height: '100%',
  },
  artworkPlaceholder: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F5F5F5',
  },
  infoContainer: {
    alignItems: 'center',
    paddingHorizontal: 40,
    marginBottom: 20,
  },
  trackTitleLarge: {
    fontSize: 22,
    fontWeight: '700',
    color: '#333',
    textAlign: 'center',
  },
  trackArtistLarge: {
    fontSize: 16,
    color: '#666',
    marginTop: 8,
    textAlign: 'center',
  },
  progressContainer: {
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  progressBarContainer: {
    width: '100%',
    height: 6,
    backgroundColor: '#E0E0E0',
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: '#0066B3',
    borderRadius: 3,
  },
  timeContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: -8,
  },
  timeText: {
    fontSize: 12,
    color: '#666',
  },
  controlsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  secondaryButton: {
    padding: 12,
  },
  controlButton: {
    padding: 12,
    marginHorizontal: 8,
  },
  playButton: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: '#0066B3',
    justifyContent: 'center',
    alignItems: 'center',
    marginHorizontal: 16,
    shadowColor: '#0066B3',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  queueContainer: {
    flex: 1,
    paddingHorizontal: 16,
  },
  queueTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 16,
  },
  trackItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 12,
    marginBottom: 8,
    backgroundColor: '#F5F5F5',
  },
  trackItemActive: {
    backgroundColor: '#E3F2FD',
  },
  trackArtwork: {
    width: 48,
    height: 48,
    borderRadius: 8,
    backgroundColor: '#E0E0E0',
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  trackArtworkImage: {
    width: '100%',
    height: '100%',
  },
  trackInfo: {
    flex: 1,
    marginLeft: 12,
  },
  trackTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  trackArtist: {
    fontSize: 12,
    color: '#666',
    marginTop: 2,
  },
  emptyState: {
    alignItems: 'center',
    marginTop: 40,
  },
  emptyText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#666',
    marginTop: 12,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#999',
    marginTop: 4,
  },
});

export default MusicPlayerScreen;
