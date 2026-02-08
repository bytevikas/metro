// Mini Music Player Component (Expo compatible)
import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { MaterialCommunityIcons as Icon } from '@expo/vector-icons';
import MusicService, { State } from '../services/MusicService';

const MiniPlayer = ({ onExpand, style }) => {
  const [currentTrack, setCurrentTrack] = useState(null);
  const [progress, setProgress] = useState({ position: 0, duration: 0 });
  const [playbackState, setPlaybackState] = useState(State.None);

  useEffect(() => {
    loadCurrentTrack();
    const interval = setInterval(updateProgress, 1000);
    return () => clearInterval(interval);
  }, []);

  const updateProgress = async () => {
    const prog = await MusicService.getProgress();
    setProgress(prog);
    const state = await MusicService.getPlaybackState();
    setPlaybackState(state);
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
    updateProgress();
  };

  const handleNext = async () => {
    await MusicService.skipToNext();
  };

  const handlePrevious = async () => {
    await MusicService.skipToPrevious();
  };

  if (!currentTrack) return null;

  const progressPercent = progress.duration > 0
    ? (progress.position / progress.duration) * 100
    : 0;

  return (
    <TouchableOpacity
      style={[styles.container, style]}
      onPress={onExpand}
      activeOpacity={0.9}
    >
      <View style={styles.progressBar}>
        <View style={[styles.progressFill, { width: `${progressPercent}%` }]} />
      </View>

      <View style={styles.content}>
        <View style={styles.artwork}>
          {currentTrack.artwork ? (
            <Image source={{ uri: currentTrack.artwork }} style={styles.artworkImage} />
          ) : (
            <Icon name="music" size={24} color="#666" />
          )}
        </View>

        <View style={styles.trackInfo}>
          <Text style={styles.trackTitle} numberOfLines={1}>
            {currentTrack.title || 'Unknown Track'}
          </Text>
          <Text style={styles.trackArtist} numberOfLines={1}>
            {currentTrack.artist || 'Unknown Artist'}
          </Text>
        </View>

        <View style={styles.controls}>
          <TouchableOpacity onPress={handlePrevious} style={styles.controlButton}>
            <Icon name="skip-previous" size={24} color="#333" />
          </TouchableOpacity>

          <TouchableOpacity onPress={togglePlayPause} style={styles.playButton}>
            <Icon
              name={playbackState === State.Playing ? 'pause' : 'play'}
              size={28}
              color="#FFF"
            />
          </TouchableOpacity>

          <TouchableOpacity onPress={handleNext} style={styles.controlButton}>
            <Icon name="skip-next" size={24} color="#333" />
          </TouchableOpacity>
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#FFF',
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 10,
  },
  progressBar: {
    height: 3,
    backgroundColor: '#E0E0E0',
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#0066B3',
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
  },
  artwork: {
    width: 48,
    height: 48,
    borderRadius: 8,
    backgroundColor: '#F5F5F5',
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  artworkImage: {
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
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  controlButton: {
    padding: 8,
  },
  playButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#0066B3',
    justifyContent: 'center',
    alignItems: 'center',
    marginHorizontal: 4,
  },
});

export default MiniPlayer;
