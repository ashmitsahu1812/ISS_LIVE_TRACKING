// Lightweight local geo lookup — no external API needed
// Returns a human-readable location name for any lat/lon

interface Region {
  name: string;
  latMin: number;
  latMax: number;
  lonMin: number;
  lonMax: number;
}

// Rough bounding boxes for major land regions (ordered specific → general)
const REGIONS: Region[] = [
  // North America
  { name: 'Alaska, USA', latMin: 54, latMax: 72, lonMin: -170, lonMax: -130 },
  { name: 'Canada', latMin: 49, latMax: 72, lonMin: -141, lonMax: -52 },
  { name: 'USA', latMin: 25, latMax: 49, lonMin: -125, lonMax: -66 },
  { name: 'Mexico', latMin: 14, latMax: 32, lonMin: -118, lonMax: -86 },
  { name: 'Cuba', latMin: 19, latMax: 23, lonMin: -85, lonMax: -74 },
  { name: 'Central America', latMin: 7, latMax: 18, lonMin: -92, lonMax: -77 },
  { name: 'Caribbean', latMin: 10, latMax: 27, lonMin: -85, lonMax: -59 },

  // South America
  { name: 'Colombia', latMin: -4, latMax: 13, lonMin: -79, lonMax: -66 },
  { name: 'Venezuela', latMin: 0, latMax: 13, lonMin: -73, lonMax: -59 },
  { name: 'Brazil', latMin: -34, latMax: 5, lonMin: -74, lonMax: -34 },
  { name: 'Peru', latMin: -18, latMax: 0, lonMin: -82, lonMax: -68 },
  { name: 'Bolivia', latMin: -23, latMax: -9, lonMin: -70, lonMax: -57 },
  { name: 'Argentina', latMin: -55, latMax: -21, lonMin: -74, lonMax: -53 },
  { name: 'Chile', latMin: -56, latMax: -17, lonMin: -76, lonMax: -66 },

  // Europe
  { name: 'UK', latMin: 49, latMax: 61, lonMin: -8, lonMax: 2 },
  { name: 'Ireland', latMin: 51, latMax: 55, lonMin: -10, lonMax: -6 },
  { name: 'France', latMin: 42, latMax: 51, lonMin: -5, lonMax: 8 },
  { name: 'Spain', latMin: 36, latMax: 44, lonMin: -9, lonMax: 4 },
  { name: 'Portugal', latMin: 36, latMax: 42, lonMin: -9, lonMax: -6 },
  { name: 'Germany', latMin: 47, latMax: 55, lonMin: 6, lonMax: 15 },
  { name: 'Italy', latMin: 36, latMax: 47, lonMin: 6, lonMax: 19 },
  { name: 'Poland', latMin: 49, latMax: 55, lonMin: 14, lonMax: 24 },
  { name: 'Ukraine', latMin: 44, latMax: 52, lonMin: 22, lonMax: 40 },
  { name: 'Scandinavia', latMin: 55, latMax: 71, lonMin: 4, lonMax: 32 },
  { name: 'Russia (Europe)', latMin: 50, latMax: 70, lonMin: 30, lonMax: 60 },
  { name: 'Turkey', latMin: 36, latMax: 42, lonMin: 26, lonMax: 45 },
  { name: 'Greece', latMin: 35, latMax: 42, lonMin: 20, lonMax: 27 },

  // Africa
  { name: 'Morocco', latMin: 27, latMax: 36, lonMin: -13, lonMax: -1 },
  { name: 'Algeria', latMin: 19, latMax: 37, lonMin: -8, lonMax: 12 },
  { name: 'Libya', latMin: 19, latMax: 34, lonMin: 9, lonMax: 26 },
  { name: 'Egypt', latMin: 22, latMax: 32, lonMin: 24, lonMax: 37 },
  { name: 'West Africa', latMin: 4, latMax: 20, lonMin: -18, lonMax: 15 },
  { name: 'Central Africa', latMin: -5, latMax: 10, lonMin: 10, lonMax: 32 },
  { name: 'East Africa', latMin: -12, latMax: 15, lonMin: 32, lonMax: 52 },
  { name: 'South Africa', latMin: -35, latMax: -22, lonMin: 16, lonMax: 33 },
  { name: 'Madagascar', latMin: -26, latMax: -12, lonMin: 43, lonMax: 51 },

  // Asia
  { name: 'Saudi Arabia', latMin: 16, latMax: 32, lonMin: 36, lonMax: 56 },
  { name: 'Iran', latMin: 25, latMax: 40, lonMin: 44, lonMax: 64 },
  { name: 'Pakistan', latMin: 23, latMax: 37, lonMin: 60, lonMax: 77 },
  { name: 'India', latMin: 8, latMax: 37, lonMin: 68, lonMax: 97 },
  { name: 'China', latMin: 18, latMax: 54, lonMin: 73, lonMax: 135 },
  { name: 'Russia (Asia)', latMin: 50, latMax: 78, lonMin: 60, lonMax: 180 },
  { name: 'Kazakhstan', latMin: 40, latMax: 56, lonMin: 50, lonMax: 88 },
  { name: 'Southeast Asia', latMin: -10, latMax: 28, lonMin: 95, lonMax: 141 },
  { name: 'Japan', latMin: 30, latMax: 46, lonMin: 129, lonMax: 146 },
  { name: 'Korean Peninsula', latMin: 34, latMax: 43, lonMin: 124, lonMax: 132 },

  // Oceania
  { name: 'Australia', latMin: -44, latMax: -10, lonMin: 113, lonMax: 154 },
  { name: 'New Zealand', latMin: -47, latMax: -34, lonMin: 166, lonMax: 178 },
  { name: 'Papua New Guinea', latMin: -12, latMax: 0, lonMin: 140, lonMax: 156 },

  // Polar
  { name: 'Arctic Ocean', latMin: 66, latMax: 90, lonMin: -180, lonMax: 180 },
  { name: 'Antarctica', latMin: -90, latMax: -60, lonMin: -180, lonMax: 180 },
];

// Ocean zones (checked after land regions fail)
const getOceanName = (lat: number, lon: number): string => {
  if (lat > 66) return 'Arctic Ocean';
  if (lat < -60) return 'Southern Ocean';
  if (lon >= -180 && lon <= -20 && lat >= 0) return 'North Atlantic Ocean';
  if (lon >= -70 && lon <= 20 && lat < 0) return 'South Atlantic Ocean';
  if (lon > -20 && lon <= 70 && lat >= -10 && lat <= 30) return 'Arabian Sea / Indian Ocean';
  if (lon > 20 && lon <= 120 && lat < 0) return 'Indian Ocean';
  if (lon > 120 || lon < -120) {
    if (lat >= 0) return 'North Pacific Ocean';
    return 'South Pacific Ocean';
  }
  return 'Over Ocean';
};

export const getLocationName = (lat: number, lon: number): string => {
  for (const region of REGIONS) {
    if (
      lat >= region.latMin &&
      lat <= region.latMax &&
      lon >= region.lonMin &&
      lon <= region.lonMax
    ) {
      return region.name;
    }
  }
  return getOceanName(lat, lon);
};
