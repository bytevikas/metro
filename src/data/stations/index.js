// Delhi Metro Stations Index - Combines all lines
import RED_LINE_STATIONS from './redLine';
import YELLOW_LINE_STATIONS from './yellowLine';
import BLUE_LINE_STATIONS, { BLUE_LINE_BRANCH_STATIONS } from './blueLine';
import VIOLET_LINE_STATIONS from './violetLine';
import PINK_LINE_STATIONS from './pinkLine';
import MAGENTA_LINE_STATIONS from './magentaLine';
import GREEN_LINE_STATIONS, { GREEN_LINE_BRANCH_STATIONS } from './greenLine';
import AIRPORT_LINE_STATIONS from './airportLine';
import GREY_LINE_STATIONS from './greyLine';
import AQUA_LINE_STATIONS from './aquaLine';

// All stations combined into a single map for quick lookup
export const ALL_STATIONS = {};

const addStationsToMap = (stations, lineId) => {
  stations.forEach(station => {
    if (ALL_STATIONS[station.id]) {
      // Station already exists (interchange), add the line
      if (!ALL_STATIONS[station.id].lines.includes(lineId)) {
        ALL_STATIONS[station.id].lines.push(lineId);
      }
    } else {
      ALL_STATIONS[station.id] = {
        ...station,
        lines: [lineId],
      };
    }
  });
};

addStationsToMap(RED_LINE_STATIONS, 'red');
addStationsToMap(YELLOW_LINE_STATIONS, 'yellow');
addStationsToMap(BLUE_LINE_STATIONS, 'blue');
addStationsToMap(BLUE_LINE_BRANCH_STATIONS, 'blue');
addStationsToMap(VIOLET_LINE_STATIONS, 'violet');
addStationsToMap(PINK_LINE_STATIONS, 'pink');
addStationsToMap(MAGENTA_LINE_STATIONS, 'magenta');
addStationsToMap(GREEN_LINE_STATIONS, 'green');
addStationsToMap(GREEN_LINE_BRANCH_STATIONS, 'green');
addStationsToMap(AIRPORT_LINE_STATIONS, 'airport');
addStationsToMap(GREY_LINE_STATIONS, 'grey');
addStationsToMap(AQUA_LINE_STATIONS, 'aqua');

// Line-wise station arrays
export const LINE_STATIONS = {
  red: RED_LINE_STATIONS,
  yellow: YELLOW_LINE_STATIONS,
  blue: BLUE_LINE_STATIONS,
  blue_branch: BLUE_LINE_BRANCH_STATIONS,
  violet: VIOLET_LINE_STATIONS,
  pink: PINK_LINE_STATIONS,
  magenta: MAGENTA_LINE_STATIONS,
  green: GREEN_LINE_STATIONS,
  green_branch: GREEN_LINE_BRANCH_STATIONS,
  airport: AIRPORT_LINE_STATIONS,
  grey: GREY_LINE_STATIONS,
  aqua: AQUA_LINE_STATIONS,
};

// Get all stations as array
export const getAllStationsArray = () => Object.values(ALL_STATIONS);

// Search stations by name
export const searchStations = (query) => {
  const lowerQuery = query.toLowerCase();
  return getAllStationsArray().filter(
    station =>
      station.name.toLowerCase().includes(lowerQuery) ||
      station.hindi.includes(query)
  );
};

// Get station by ID
export const getStationById = (id) => ALL_STATIONS[id];

// Get interchange stations
export const getInterchangeStations = () => {
  return getAllStationsArray().filter(station => station.lines.length > 1);
};

// Get stations for a specific line
export const getStationsForLine = (lineId) => LINE_STATIONS[lineId] || [];

export {
  RED_LINE_STATIONS,
  YELLOW_LINE_STATIONS,
  BLUE_LINE_STATIONS,
  BLUE_LINE_BRANCH_STATIONS,
  VIOLET_LINE_STATIONS,
  PINK_LINE_STATIONS,
  MAGENTA_LINE_STATIONS,
  GREEN_LINE_STATIONS,
  GREEN_LINE_BRANCH_STATIONS,
  AIRPORT_LINE_STATIONS,
  GREY_LINE_STATIONS,
  AQUA_LINE_STATIONS,
};

export default ALL_STATIONS;
