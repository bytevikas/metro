// Route Finding Service using Dijkstra's Algorithm
import { ALL_STATIONS, LINE_STATIONS } from '../data/stations';
import { LINE_COLORS } from '../data/metroLines';

// Build graph adjacency list from station data
const buildGraph = () => {
  const graph = {};
  
  Object.keys(LINE_STATIONS).forEach(lineId => {
    const stations = LINE_STATIONS[lineId];
    stations.forEach((station, index) => {
      if (!graph[station.id]) {
        graph[station.id] = [];
      }
      
      // Add connections to previous station
      if (index > 0) {
        const prevStation = stations[index - 1];
        graph[station.id].push({
          to: prevStation.id,
          line: lineId,
          weight: 1, // Each station hop = 1 unit
        });
      }
      
      // Add connections to next station
      if (index < stations.length - 1) {
        const nextStation = stations[index + 1];
        graph[station.id].push({
          to: nextStation.id,
          line: lineId,
          weight: 1,
        });
      }
    });
  });
  
  return graph;
};

const METRO_GRAPH = buildGraph();

// Priority Queue implementation for Dijkstra
class PriorityQueue {
  constructor() {
    this.values = [];
  }
  
  enqueue(val, priority) {
    this.values.push({ val, priority });
    this.sort();
  }
  
  dequeue() {
    return this.values.shift();
  }
  
  sort() {
    this.values.sort((a, b) => a.priority - b.priority);
  }
  
  isEmpty() {
    return this.values.length === 0;
  }
}

// Find shortest path using Dijkstra's algorithm
export const findShortestPath = (startId, endId) => {
  if (!METRO_GRAPH[startId] || !METRO_GRAPH[endId]) {
    return null;
  }
  
  const distances = {};
  const previous = {};
  const previousLine = {};
  const pq = new PriorityQueue();
  
  // Initialize
  Object.keys(METRO_GRAPH).forEach(station => {
    distances[station] = station === startId ? 0 : Infinity;
    previous[station] = null;
    previousLine[station] = null;
  });
  
  pq.enqueue(startId, 0);
  
  while (!pq.isEmpty()) {
    const { val: current } = pq.dequeue();
    
    if (current === endId) break;
    
    if (distances[current] === Infinity) continue;
    
    METRO_GRAPH[current].forEach(neighbor => {
      // Add interchange penalty (2 units) if line changes
      const lineChangePenalty = 
        previousLine[current] && previousLine[current] !== neighbor.line ? 2 : 0;
      
      const newDist = distances[current] + neighbor.weight + lineChangePenalty;
      
      if (newDist < distances[neighbor.to]) {
        distances[neighbor.to] = newDist;
        previous[neighbor.to] = current;
        previousLine[neighbor.to] = neighbor.line;
        pq.enqueue(neighbor.to, newDist);
      }
    });
  }
  
  // Reconstruct path
  const path = [];
  let current = endId;
  
  while (current) {
    path.unshift({
      stationId: current,
      station: ALL_STATIONS[current],
      line: previousLine[current],
    });
    current = previous[current];
  }
  
  if (path[0]?.stationId !== startId) {
    return null; // No path found
  }
  
  return {
    path,
    totalStations: path.length,
    distance: distances[endId],
    interchanges: countInterchanges(path),
  };
};

// Count number of line changes
const countInterchanges = (path) => {
  let count = 0;
  let currentLine = null;
  
  path.forEach(node => {
    if (node.line && node.line !== currentLine) {
      if (currentLine !== null) count++;
      currentLine = node.line;
    }
  });
  
  return count;
};

// Get detailed route with segments
export const getDetailedRoute = (startId, endId) => {
  const result = findShortestPath(startId, endId);
  if (!result) return null;
  
  const segments = [];
  let currentSegment = null;
  
  result.path.forEach((node, index) => {
    if (!currentSegment || node.line !== currentSegment.line) {
      if (currentSegment) {
        segments.push(currentSegment);
      }
      currentSegment = {
        line: node.line,
        lineColor: LINE_COLORS[node.line] || '#666',
        stations: [],
        startStation: node.station,
      };
    }
    currentSegment.stations.push(node.station);
    currentSegment.endStation = node.station;
  });
  
  if (currentSegment) {
    segments.push(currentSegment);
  }
  
  return {
    ...result,
    segments,
    estimatedTime: calculateTravelTime(result.totalStations, result.interchanges),
  };
};

// Calculate estimated travel time (in minutes)
const calculateTravelTime = (stations, interchanges) => {
  const avgTimePerStation = 2.5; // minutes
  const interchangeTime = 5; // minutes per interchange
  return Math.round(stations * avgTimePerStation + interchanges * interchangeTime);
};

// Find nearby stations based on coordinates
export const findNearbyStations = (latitude, longitude, radius = 1) => {
  const stations = Object.values(ALL_STATIONS);
  
  return stations
    .map(station => ({
      ...station,
      distance: calculateDistance(latitude, longitude, station.lat, station.lng),
    }))
    .filter(station => station.distance <= radius)
    .sort((a, b) => a.distance - b.distance);
};

// Calculate distance between two coordinates (Haversine formula)
const calculateDistance = (lat1, lon1, lat2, lon2) => {
  const R = 6371; // Earth's radius in km
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
};

const toRad = (deg) => deg * (Math.PI / 180);

// Build segments from path
const buildSegments = (path) => {
  if (!path || path.length === 0) return [];
  
  const segments = [];
  let currentSegment = null;
  
  path.forEach((node) => {
    if (!currentSegment || node.line !== currentSegment.line) {
      if (currentSegment) {
        segments.push(currentSegment);
      }
      currentSegment = {
        line: node.line || 'blue', // Default to blue if no line
        lineColor: LINE_COLORS[node.line] || '#0066B3',
        stations: [],
        startStation: node.station,
      };
    }
    currentSegment.stations.push(node.station);
    currentSegment.endStation = node.station;
  });
  
  if (currentSegment) {
    segments.push(currentSegment);
  }
  
  return segments;
};

// Get alternative routes
export const getAlternativeRoutes = (startId, endId, maxRoutes = 3) => {
  const routes = [];
  const primaryRoute = getDetailedRoute(startId, endId);
  
  if (primaryRoute) {
    routes.push({ ...primaryRoute, type: 'fastest' });
  }
  
  // Find route with minimum interchanges
  const minInterchangeRoute = findMinInterchangeRoute(startId, endId);
  if (minInterchangeRoute && minInterchangeRoute.path.length > 0) {
    // Build segments for min interchange route
    const segments = buildSegments(minInterchangeRoute.path);
    const estimatedTime = calculateTravelTime(minInterchangeRoute.totalStations, minInterchangeRoute.interchanges);
    
    // Only add if different from primary route
    if (!primaryRoute || minInterchangeRoute.interchanges !== primaryRoute.interchanges) {
      routes.push({ 
        ...minInterchangeRoute, 
        segments,
        estimatedTime,
        type: 'minimum_interchange' 
      });
    }
  }
  
  return routes.slice(0, maxRoutes);
};

// Find route with minimum interchanges (BFS based)
const findMinInterchangeRoute = (startId, endId) => {
  // Simple BFS prioritizing staying on same line
  const visited = new Set();
  const queue = [[startId, [], null]];
  
  while (queue.length > 0) {
    const [current, path, currentLine] = queue.shift();
    
    if (current === endId) {
      return {
        path: path.map((p, i) => ({
          stationId: p.id,
          station: ALL_STATIONS[p.id],
          line: p.line,
        })),
        totalStations: path.length,
        interchanges: countInterchanges(path.map(p => ({ line: p.line }))),
      };
    }
    
    if (visited.has(current)) continue;
    visited.add(current);
    
    const neighbors = METRO_GRAPH[current] || [];
    
    // Prioritize same line
    const sortedNeighbors = [...neighbors].sort((a, b) => {
      if (a.line === currentLine && b.line !== currentLine) return -1;
      if (b.line === currentLine && a.line !== currentLine) return 1;
      return 0;
    });
    
    sortedNeighbors.forEach(neighbor => {
      if (!visited.has(neighbor.to)) {
        queue.push([
          neighbor.to,
          [...path, { id: neighbor.to, line: neighbor.line }],
          neighbor.line,
        ]);
      }
    });
  }
  
  return null;
};

export default {
  findShortestPath,
  getDetailedRoute,
  findNearbyStations,
  getAlternativeRoutes,
};
