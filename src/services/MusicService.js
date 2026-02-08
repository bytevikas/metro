// Music Player Service using expo-av (Expo compatible)
import { Audio } from 'expo-av';
import * as MediaLibrary from 'expo-media-library';

let sound = null;
let isInitialized = false;
let queue = [];
let currentIndex = 0;
let repeatMode = 'off'; // 'off', 'track', 'queue'
let isPlaying = false;

// State constants
export const State = {
  None: 'none',
  Playing: 'playing',
  Paused: 'paused',
  Stopped: 'stopped',
};

// Initialize Audio
export const setupPlayer = async () => {
  if (isInitialized) return true;
  
  try {
    await Audio.setAudioModeAsync({
      allowsRecordingIOS: false,
      staysActiveInBackground: true,
      playsInSilentModeIOS: true,
      shouldDuckAndroid: true,
      playThroughEarpieceAndroid: false,
    });
    
    isInitialized = true;
    return true;
  } catch (error) {
    console.error('Error setting up player:', error);
    return false;
  }
};

// Playback service (stub for compatibility)
export const PlaybackService = async () => {
  // expo-av handles this internally
};

// Request media library permission
export const requestStoragePermission = async () => {
  try {
    const { status } = await MediaLibrary.requestPermissionsAsync();
    return status === 'granted';
  } catch (err) {
    console.error('Permission error:', err);
    return false;
  }
};

// Get music files from device
export const getMusicFiles = async () => {
  try {
    const hasPermission = await requestStoragePermission();
    if (!hasPermission) return [];
    
    const media = await MediaLibrary.getAssetsAsync({
      mediaType: 'audio',
      first: 100,
    });
    
    const musicFiles = media.assets.map((asset, index) => ({
      id: asset.id || `track_${index}`,
      url: asset.uri,
      title: asset.filename?.replace(/\.[^/.]+$/, '') || `Track ${index + 1}`,
      artist: 'Unknown Artist',
      album: 'Unknown Album',
      duration: asset.duration || 0,
      artwork: null,
    }));
    
    return musicFiles;
  } catch (error) {
    console.error('Error getting music files:', error);
    return [];
  }
};

// Add tracks to queue
export const addTracks = async (tracks) => {
  try {
    queue = [...queue, ...tracks];
    return true;
  } catch (error) {
    console.error('Error adding tracks:', error);
    return false;
  }
};

// Load and play current track
const loadCurrentTrack = async () => {
  if (queue.length === 0 || currentIndex >= queue.length) return false;
  
  try {
    if (sound) {
      await sound.unloadAsync();
    }
    
    const track = queue[currentIndex];
    const { sound: newSound } = await Audio.Sound.createAsync(
      { uri: track.url },
      { shouldPlay: true },
      onPlaybackStatusUpdate
    );
    
    sound = newSound;
    isPlaying = true;
    return true;
  } catch (error) {
    console.error('Error loading track:', error);
    return false;
  }
};

// Playback status update callback
const onPlaybackStatusUpdate = (status) => {
  if (status.didJustFinish) {
    handleTrackEnd();
  }
};

// Handle track end
const handleTrackEnd = async () => {
  if (repeatMode === 'track') {
    await seekTo(0);
    await play();
  } else if (currentIndex < queue.length - 1) {
    await skipToNext();
  } else if (repeatMode === 'queue') {
    currentIndex = 0;
    await loadCurrentTrack();
  } else {
    isPlaying = false;
  }
};

// Play music
export const play = async () => {
  try {
    if (sound) {
      await sound.playAsync();
      isPlaying = true;
    } else if (queue.length > 0) {
      await loadCurrentTrack();
    }
  } catch (error) {
    console.error('Error playing:', error);
  }
};

// Pause music
export const pause = async () => {
  try {
    if (sound) {
      await sound.pauseAsync();
      isPlaying = false;
    }
  } catch (error) {
    console.error('Error pausing:', error);
  }
};

// Stop music
export const stop = async () => {
  try {
    if (sound) {
      await sound.stopAsync();
      isPlaying = false;
    }
  } catch (error) {
    console.error('Error stopping:', error);
  }
};

// Skip to next track
export const skipToNext = async () => {
  try {
    if (currentIndex < queue.length - 1) {
      currentIndex++;
      await loadCurrentTrack();
    }
  } catch (error) {
    console.error('Error skipping to next:', error);
  }
};

// Skip to previous track
export const skipToPrevious = async () => {
  try {
    if (currentIndex > 0) {
      currentIndex--;
      await loadCurrentTrack();
    }
  } catch (error) {
    console.error('Error skipping to previous:', error);
  }
};

// Seek to position (in seconds)
export const seekTo = async (position) => {
  try {
    if (sound) {
      await sound.setPositionAsync(position * 1000);
    }
  } catch (error) {
    console.error('Error seeking:', error);
  }
};

// Get current track
export const getCurrentTrack = async () => {
  try {
    if (queue.length > 0 && currentIndex < queue.length) {
      return queue[currentIndex];
    }
    return null;
  } catch (error) {
    console.error('Error getting current track:', error);
    return null;
  }
};

// Get playback state
export const getPlaybackState = async () => {
  try {
    if (!sound) return State.None;
    const status = await sound.getStatusAsync();
    if (status.isPlaying) return State.Playing;
    if (status.positionMillis > 0) return State.Paused;
    return State.Stopped;
  } catch (error) {
    console.error('Error getting state:', error);
    return State.None;
  }
};

// Get progress
export const getProgress = async () => {
  try {
    if (!sound) return { position: 0, duration: 0 };
    const status = await sound.getStatusAsync();
    return {
      position: (status.positionMillis || 0) / 1000,
      duration: (status.durationMillis || 0) / 1000,
    };
  } catch (error) {
    console.error('Error getting progress:', error);
    return { position: 0, duration: 0 };
  }
};

// Set repeat mode
export const setRepeatMode = async (mode) => {
  repeatMode = mode;
};

// Toggle repeat mode
export const toggleRepeatMode = async () => {
  if (repeatMode === 'off') {
    repeatMode = 'track';
  } else if (repeatMode === 'track') {
    repeatMode = 'queue';
  } else {
    repeatMode = 'off';
  }
  return repeatMode;
};

// Shuffle queue
export const shuffleQueue = async () => {
  try {
    const currentTrack = queue[currentIndex];
    
    // Fisher-Yates shuffle
    for (let i = queue.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [queue[i], queue[j]] = [queue[j], queue[i]];
    }
    
    // Find new index of current track
    currentIndex = queue.findIndex(t => t.id === currentTrack?.id) || 0;
    
    return true;
  } catch (error) {
    console.error('Error shuffling:', error);
    return false;
  }
};

// Clear queue
export const clearQueue = async () => {
  try {
    if (sound) {
      await sound.unloadAsync();
      sound = null;
    }
    queue = [];
    currentIndex = 0;
    isPlaying = false;
  } catch (error) {
    console.error('Error clearing queue:', error);
  }
};

// Get queue
export const getQueue = async () => {
  return queue;
};

// Play specific track
export const playTrack = async (trackId) => {
  try {
    const trackIndex = queue.findIndex(t => t.id === trackId);
    if (trackIndex !== -1) {
      currentIndex = trackIndex;
      await loadCurrentTrack();
    }
  } catch (error) {
    console.error('Error playing track:', error);
  }
};

export default {
  setupPlayer,
  PlaybackService,
  getMusicFiles,
  addTracks,
  play,
  pause,
  stop,
  skipToNext,
  skipToPrevious,
  seekTo,
  getCurrentTrack,
  getPlaybackState,
  getProgress,
  setRepeatMode,
  toggleRepeatMode,
  shuffleQueue,
  clearQueue,
  getQueue,
  playTrack,
  State,
};
