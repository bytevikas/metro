// Delhi Metro Fare Calculation Service
// Based on actual DMRC fare structure (2024)

// Fare slabs based on distance (number of stations)
const FARE_SLABS = [
  { maxStations: 2, fare: 10 },
  { maxStations: 5, fare: 20 },
  { maxStations: 12, fare: 30 },
  { maxStations: 21, fare: 40 },
  { maxStations: 32, fare: 50 },
  { maxStations: Infinity, fare: 60 },
];

// Airport Express Line separate fare
const AIRPORT_EXPRESS_FARES = {
  new_delhi_to_airport_t3: 60,
  new_delhi_to_dwarka_sector_21: 60,
  shivaji_stadium_to_airport_t3: 60,
  dhaula_kuan_to_airport_t3: 40,
  delhi_aerocity_to_airport_t3: 20,
};

// Smart card discount (10%)
const SMART_CARD_DISCOUNT = 0.10;

// Calculate base fare based on number of stations
export const calculateBaseFare = (numStations) => {
  const slab = FARE_SLABS.find(s => numStations <= s.maxStations);
  return slab ? slab.fare : 60;
};

// Calculate fare for a route
export const calculateFare = (route, options = {}) => {
  const { useSmartCard = false, isStudent = false, isSenior = false } = options;
  
  if (!route || !route.path) return null;
  
  const numStations = route.totalStations;
  let baseFare = calculateBaseFare(numStations);
  
  // Check if route includes Airport Express
  const hasAirportExpress = route.segments?.some(s => s.line === 'airport');
  
  if (hasAirportExpress) {
    // Airport Express has separate fare structure
    baseFare = calculateAirportExpressFare(route);
  }
  
  let finalFare = baseFare;
  
  // Apply smart card discount
  if (useSmartCard) {
    finalFare = Math.round(finalFare * (1 - SMART_CARD_DISCOUNT));
  }
  
  // Student concession (not available on metro, but keeping for future)
  if (isStudent) {
    // No student concession currently
  }
  
  // Senior citizen concession (not available, but keeping for future)
  if (isSenior) {
    // No senior concession currently
  }
  
  return {
    baseFare,
    finalFare,
    discount: baseFare - finalFare,
    smartCardUsed: useSmartCard,
    numStations,
    fareBreakdown: getFareBreakdown(route, baseFare),
  };
};

// Calculate Airport Express fare
const calculateAirportExpressFare = (route) => {
  const airportStations = ['new_delhi', 'shivaji_stadium', 'dhaula_kuan', 'delhi_aerocity', 'airport_t3', 'dwarka_sector_21'];
  
  let airportSegmentFare = 60; // Default max fare
  
  // Find airport segment start and end
  const airportSegment = route.segments?.find(s => s.line === 'airport');
  if (airportSegment) {
    const startIdx = airportStations.indexOf(airportSegment.startStation?.id);
    const endIdx = airportStations.indexOf(airportSegment.endStation?.id);
    const stationCount = Math.abs(endIdx - startIdx);
    
    if (stationCount <= 1) airportSegmentFare = 20;
    else if (stationCount <= 2) airportSegmentFare = 40;
    else airportSegmentFare = 60;
  }
  
  // Add regular metro fare for non-airport segments
  const regularSegments = route.segments?.filter(s => s.line !== 'airport') || [];
  let regularStations = regularSegments.reduce((sum, s) => sum + s.stations.length, 0);
  const regularFare = regularStations > 0 ? calculateBaseFare(regularStations) : 0;
  
  return airportSegmentFare + regularFare;
};

// Get fare breakdown for display
const getFareBreakdown = (route, totalFare) => {
  const breakdown = [];
  
  route.segments?.forEach(segment => {
    breakdown.push({
      line: segment.line,
      lineColor: segment.lineColor,
      stations: segment.stations.length,
      from: segment.startStation?.name,
      to: segment.endStation?.name,
    });
  });
  
  return breakdown;
};

// Get fare for return journey (same as one-way)
export const calculateReturnFare = (route, options = {}) => {
  const oneWayFare = calculateFare(route, options);
  if (!oneWayFare) return null;
  
  return {
    oneWay: oneWayFare,
    return: oneWayFare,
    total: {
      baseFare: oneWayFare.baseFare * 2,
      finalFare: oneWayFare.finalFare * 2,
      discount: oneWayFare.discount * 2,
    },
  };
};

// Get monthly pass prices
export const getMonthlyPassPrices = () => {
  return {
    zone1: { name: '1-2 Zones', price: 800 },
    zone2: { name: '1-3 Zones', price: 1200 },
    zone3: { name: '1-4 Zones', price: 1600 },
    allZones: { name: 'All Zones', price: 2000 },
    student: { name: 'Student Pass', price: 600 },
  };
};

// Estimate daily/weekly/monthly savings
export const calculateSavings = (route, tripsPerDay = 2, daysPerWeek = 5) => {
  const fareInfo = calculateFare(route, { useSmartCard: true });
  if (!fareInfo) return null;
  
  const dailyCost = fareInfo.finalFare * tripsPerDay;
  const weeklyCost = dailyCost * daysPerWeek;
  const monthlyCost = weeklyCost * 4;
  
  const monthlyPass = getMonthlyPassPrices().allZones.price;
  const monthlySavingsWithPass = monthlyCost - monthlyPass;
  
  return {
    perTrip: fareInfo.finalFare,
    daily: dailyCost,
    weekly: weeklyCost,
    monthly: monthlyCost,
    monthlyPassPrice: monthlyPass,
    savingsWithPass: monthlySavingsWithPass > 0 ? monthlySavingsWithPass : 0,
    recommendPass: monthlySavingsWithPass > 0,
  };
};

export default {
  calculateFare,
  calculateBaseFare,
  calculateReturnFare,
  getMonthlyPassPrices,
  calculateSavings,
};
