// Country -> Timezones -> Default Coordinates (latitude, longitude)
export const COUNTRY_GEO_DATA = [
  {
    country: 'India',
    timezones: [
      { tz: 'Asia/Kolkata', label: 'Asia/Kolkata (IST)', lat: 20.5937, lng: 78.9629 },
    ],
  },
  {
    country: 'United States',
    timezones: [
      { tz: 'America/New_York', label: 'America/New_York (EST/EDT)', lat: 40.7128, lng: -74.0060 },
      { tz: 'America/Chicago', label: 'America/Chicago (CST/CDT)', lat: 41.8781, lng: -87.6298 },
      { tz: 'America/Denver', label: 'America/Denver (MST/MDT)', lat: 39.7392, lng: -104.9903 },
      { tz: 'America/Los_Angeles', label: 'America/Los_Angeles (PST/PDT)', lat: 34.0522, lng: -118.2437 },
    ],
  },
  {
    country: 'United Kingdom',
    timezones: [
      { tz: 'Europe/London', label: 'Europe/London (GMT/BST)', lat: 51.5072, lng: -0.1276 },
    ],
  },
  {
    country: 'Canada',
    timezones: [
      { tz: 'America/Toronto', label: 'America/Toronto (EST/EDT)', lat: 43.6532, lng: -79.3832 },
      { tz: 'America/Vancouver', label: 'America/Vancouver (PST/PDT)', lat: 49.2827, lng: -123.1207 },
      { tz: 'America/Edmonton', label: 'America/Edmonton (MST/MDT)', lat: 53.5461, lng: -113.4938 },
    ],
  },
  {
    country: 'Australia',
    timezones: [
      { tz: 'Australia/Sydney', label: 'Australia/Sydney (AEST/AEDT)', lat: -33.8688, lng: 151.2093 },
      { tz: 'Australia/Melbourne', label: 'Australia/Melbourne (AEST/AEDT)', lat: -37.8136, lng: 144.9631 },
      { tz: 'Australia/Perth', label: 'Australia/Perth (AWST)', lat: -31.9505, lng: 115.8605 },
    ],
  },
  {
    country: 'United Arab Emirates',
    timezones: [
      { tz: 'Asia/Dubai', label: 'Asia/Dubai (GST)', lat: 25.2048, lng: 55.2708 },
    ],
  },
  {
    country: 'Singapore',
    timezones: [
      { tz: 'Asia/Singapore', label: 'Asia/Singapore (SGT)', lat: 1.3521, lng: 103.8198 },
    ],
  },
  {
    country: 'Germany',
    timezones: [
      { tz: 'Europe/Berlin', label: 'Europe/Berlin (CET/CEST)', lat: 52.5200, lng: 13.4050 },
    ],
  },
  {
    country: 'Nepal',
    timezones: [
      { tz: 'Asia/Kathmandu', label: 'Asia/Kathmandu (NPT)', lat: 27.7172, lng: 85.3240 },
    ],
  },
  {
    country: 'Sri Lanka',
    timezones: [
      { tz: 'Asia/Colombo', label: 'Asia/Colombo (SLST)', lat: 6.9271, lng: 79.8612 },
    ],
  },
  {
    country: 'New Zealand',
    timezones: [
      { tz: 'Pacific/Auckland', label: 'Pacific/Auckland (NZST/NZDT)', lat: -36.8509, lng: 174.7645 },
    ],
  },
  {
    country: 'Malaysia',
    timezones: [
      { tz: 'Asia/Kuala_Lumpur', label: 'Asia/Kuala_Lumpur (MYT)', lat: 3.1390, lng: 101.6869 },
    ],
  },
];

export function getCountryConfig(countryName) {
  return COUNTRY_GEO_DATA.find((c) => c.country === countryName) || COUNTRY_GEO_DATA[0];
}

export function getTimezonesForCountry(countryName) {
  return getCountryConfig(countryName).timezones;
}

export function getCoordsForCountryAndTz(countryName, tz) {
  const config = getCountryConfig(countryName);
  const found = config.timezones.find((t) => t.tz === tz) || config.timezones[0];
  return { latitude: found.lat, longitude: found.lng, timezone: found.tz };
}

const KNOWN_CITIES = {
  hyderabad: { lat: 17.385, lng: 78.4867 },
  secunderabad: { lat: 17.4399, lng: 78.4983 },
  vijayawada: { lat: 16.5062, lng: 80.648 },
  visakhapatnam: { lat: 17.6868, lng: 83.2185 },
  vizag: { lat: 17.6868, lng: 83.2185 },
  guntur: { lat: 16.3067, lng: 80.4365 },
  nellore: { lat: 14.4426, lng: 79.9865 },
  kurnool: { lat: 15.8281, lng: 78.0373 },
  rajahmundry: { lat: 17.0005, lng: 81.804 },
  kakinada: { lat: 16.9891, lng: 82.2475 },
  tirupati: { lat: 13.6288, lng: 79.4192 },
  anantapur: { lat: 14.6819, lng: 77.6006 },
  kadapa: { lat: 14.4673, lng: 78.8242 },
  eluru: { lat: 16.7107, lng: 81.0952 },
  ongole: { lat: 15.5057, lng: 80.0499 },
  machilipatnam: { lat: 16.1875, lng: 81.1389 },
  tenali: { lat: 16.2437, lng: 80.64 },
  chittoor: { lat: 13.2172, lng: 79.1003 },
  bhimavaram: { lat: 16.5449, lng: 81.5212 },
  srikakulam: { lat: 18.2949, lng: 83.8938 },
  jangareddygudem: { lat: 17.1238, lng: 81.296 },
  suryapet: { lat: 17.08, lng: 79.7925 },
  warangal: { lat: 17.9784, lng: 79.5941 },
  nizamabad: { lat: 18.6725, lng: 78.0941 },
  khammam: { lat: 17.2473, lng: 80.1514 },
  karimnagar: { lat: 18.4386, lng: 79.1288 },
  bengaluru: { lat: 12.9716, lng: 77.5946 },
  bangalore: { lat: 12.9716, lng: 77.5946 },
  chennai: { lat: 13.0827, lng: 80.2707 },
  mumbai: { lat: 19.076, lng: 72.8777 },
  delhi: { lat: 28.7041, lng: 77.1025 },
  pune: { lat: 18.5204, lng: 73.8567 },
  kolkata: { lat: 22.5726, lng: 88.3639 },
};

/**
 * Search place suggestions with coordinates using Photon API (no auth required).
 */
export async function searchPlacesWithCoords(place, country) {
  const q = (place || '').trim();
  if (q.length < 2) return [];
  const queryText = country ? `${q}, ${country}` : q;
  try {
    const res = await fetch(
      `https://photon.komoot.io/api/?q=${encodeURIComponent(queryText)}&limit=5`,
      { signal: AbortSignal.timeout(5000) }
    );
    if (!res.ok) return [];
    const data = await res.json();
    return (data?.features || [])
      .filter((f) => f?.geometry?.coordinates?.length >= 2)
      .map((f) => {
        const props = f.properties || {};
        const labelParts = [props.name, props.state, props.country].filter(Boolean);
        return {
          label: labelParts.join(', ') || q,
          city: props.name || q,
          latitude: Number(f.geometry.coordinates[1].toFixed(4)),
          longitude: Number(f.geometry.coordinates[0].toFixed(4)),
        };
      });
  } catch {
    return [];
  }
}

/**
 * Resolve a single { latitude, longitude } for a place + country.
 */
export async function lookupPlaceCoords(place, country) {
  const q = (place || '').trim();
  if (q.length < 2) return null;

  const firstSeg = q.split(',')[0].trim().toLowerCase().replace(/[^a-z]/g, '');
  if (KNOWN_CITIES[firstSeg] && (!country || country === 'India')) {
    return {
      latitude: KNOWN_CITIES[firstSeg].lat,
      longitude: KNOWN_CITIES[firstSeg].lng,
    };
  }

  const results = await searchPlacesWithCoords(q, country);
  if (results.length > 0) {
    return { latitude: results[0].latitude, longitude: results[0].longitude };
  }
  return null;
}

