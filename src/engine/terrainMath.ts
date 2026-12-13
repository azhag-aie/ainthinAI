import type { EraMode, ThinaiId } from '../data/types';

/**
 * Ancient Tamilakam geographic bounds:
 * Longitude: 74.0°E to 81.5°E (7.5° span)
 * Latitude:  7.5°N to 14.5°N (7.0° span)
 */
export const TAMILAKAM_BOUNDS = {
  minLng: 74.0,
  maxLng: 81.5,
  minLat: 7.5,
  maxLat: 14.5,
};

export const TERRAIN_WORLD_WIDTH = 44; // X axis (West -> East)
export const TERRAIN_WORLD_DEPTH = 41; // Z axis (North -> South)
export const SEA_LEVEL_Y = 0;

/**
 * Convert geographic [lat, lng] to Three.js world [x, z] coordinates.
 */
export function latLngToWorld(lat: number, lng: number): [number, number] {
  const u = (lng - TAMILAKAM_BOUNDS.minLng) / (TAMILAKAM_BOUNDS.maxLng - TAMILAKAM_BOUNDS.minLng);
  const v = (TAMILAKAM_BOUNDS.maxLat - lat) / (TAMILAKAM_BOUNDS.maxLat - TAMILAKAM_BOUNDS.minLat);
  const x = (u - 0.5) * TERRAIN_WORLD_WIDTH;
  const z = (v - 0.5) * TERRAIN_WORLD_DEPTH;
  return [x, z];
}

export function worldToLatLng(x: number, z: number): [number, number] {
  const u = x / TERRAIN_WORLD_WIDTH + 0.5;
  const v = z / TERRAIN_WORLD_DEPTH + 0.5;
  const lng = TAMILAKAM_BOUNDS.minLng + u * (TAMILAKAM_BOUNDS.maxLng - TAMILAKAM_BOUNDS.minLng);
  const lat = TAMILAKAM_BOUNDS.maxLat - v * (TAMILAKAM_BOUNDS.maxLat - TAMILAKAM_BOUNDS.minLat);
  return [lat, lng];
}

function gaussian2D(
  lat: number,
  lng: number,
  cLat: number,
  cLng: number,
  sLat: number,
  sLng: number,
): number {
  const dLat = (lat - cLat) / sLat;
  const dLng = (lng - cLng) / sLng;
  return Math.exp(-0.5 * (dLat * dLat + dLng * dLng));
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

const WEST_COAST_PTS: readonly [number, number][] = [
  [7.5, 77.56],
  [8.08, 77.55], // Cape Comorin (Kanyakumari)
  [8.48, 76.94], // Thiruvananthapuram
  [9.45, 76.33], // Alappuzha
  [10.16, 76.17], // Periyar / Muziris mouth
  [11.25, 75.77], // Kozhikode
  [12.87, 74.84], // Mangaluru
  [14.5, 74.42],
];

const EAST_COAST_PTS: readonly [number, number][] = [
  [7.5, 77.56],
  [8.08, 77.55], // Kanyakumari
  [8.4, 78.04], // Tiruchendur approach
  [8.63, 78.13], // Modern shoreline east of Korkai (~6 km east of 78.0667°E)
  [8.8, 78.16], // Thoothukudi
  [9.28, 79.16], // Rameswaram / Pamban
  [9.36, 79.01], // Modern shoreline east of Alagankulam
  [9.74, 79.02], // Pandya Thondi
  [10.28, 79.84], // Point Calimere (Kodikkarai)
  [11.14, 79.85], // Modern shoreline at Poompuhar (submerged offshore)
  [11.94, 79.83], // Puducherry
  [13.08, 80.28], // Mylapore / Chennai
  [14.5, 80.16],
];

/**
 * Piecewise smooth West Coast (Malabar / Arabian Sea) longitude at a given latitude.
 */
export function getWestCoastLng(lat: number, era: EraMode): number {
  let lng = WEST_COAST_PTS[WEST_COAST_PTS.length - 1][1];
  for (let i = 0; i < WEST_COAST_PTS.length - 1; i++) {
    if (lat <= WEST_COAST_PTS[i + 1][0]) {
      const t = clamp((lat - WEST_COAST_PTS[i][0]) / (WEST_COAST_PTS[i + 1][0] - WEST_COAST_PTS[i][0]), 0, 1);
      lng = lerp(WEST_COAST_PTS[i][1], WEST_COAST_PTS[i + 1][1], t);
      break;
    }
  }
  // Subtle Periyar delta progradation around Muziris (~4 km inland today)
  if (era === 'early-sangam') {
    const d = (lat - 10.16) / 0.25;
    const muzirisPull = Math.exp(-(d * d));
    lng += 0.045 * muzirisPull; // Sea reaches slightly further inland toward Pattanam
  }
  return lng;
}

/**
 * Piecewise smooth East Coast (Coromandel / Palk Bay / Gulf of Mannar) longitude at a given latitude.
 * Implements the verified geomorphological corrections:
 * - At Korkai (8.63°N): Early Sangam sea sits ~6 km (~0.058°–0.07° visual scale) WEST,
 *   lapping directly against excavated Korkai (78.0667°E), before 2,000 yrs of delta progradation.
 * - At Poompuhar (11.14°N): Early Sangam shoreline sits EAST offshore into the Bay of Bengal,
 *   exposing the now-submerged Kaveri port precinct before coastal erosion/submergence.
 */
export function getEastCoastLng(lat: number, era: EraMode): number {
  let lng = EAST_COAST_PTS[EAST_COAST_PTS.length - 1][1];
  for (let i = 0; i < EAST_COAST_PTS.length - 1; i++) {
    if (lat <= EAST_COAST_PTS[i + 1][0]) {
      const t = clamp((lat - EAST_COAST_PTS[i][0]) / (EAST_COAST_PTS[i + 1][0] - EAST_COAST_PTS[i][0]), 0, 1);
      lng = lerp(EAST_COAST_PTS[i][1], EAST_COAST_PTS[i + 1][1], t);
      break;
    }
  }

  if (era === 'early-sangam') {
    // 1. Korkai geomorphology: Gulf of Mannar bay reaches ~6 km west to excavated Korkai
    const dKorkai = (lat - 8.6333) / 0.24;
    const korkaiBay = Math.exp(-(dKorkai * dKorkai));
    lng -= 0.085 * korkaiBay; // Westward shoreline shift (~9 km modeled for crisp visual readability, exceeding 6 km progradation)

    // 2. Alagankulam mild Vaigai delta recession (~3 km west)
    const dAlagan = (lat - 9.3547) / 0.18;
    const alaganBay = Math.exp(-(dAlagan * dAlagan));
    lng -= 0.038 * alaganBay;

    // 3. Poompuhar coastal submergence reversal: Early Sangam landmass extends EAST offshore
    const dPoom = (lat - 11.144) / 0.34;
    const poompuharShelf = Math.exp(-(dPoom * dPoom));
    lng += 0.14 * poompuharShelf; // Eastward shelf exposure (~15 km offshore precinct)
  }

  return lng;
}

/**
 * Signed distance inside Tamilakam mainland (positive = land, negative = ocean), in degrees.
 * Also includes northern Sri Lanka (Jaffna / Eelam tip) for authentic Palk Strait geography.
 */
export function getCoastSignedDistance(lat: number, lng: number, era: EraMode): number {
  const southTipLat = 8.08;
  const westLng = getWestCoastLng(lat, era);
  const eastLng = getEastCoastLng(lat, era);

  let mainlandDist: number;
  if (lat < southTipLat) {
    const dLat = southTipLat - lat;
    const dLng = lng - 77.55;
    mainlandDist = -Math.hypot(dLat, dLng);
  } else {
    const dWest = lng - westLng;
    const dEast = eastLng - lng;
    mainlandDist = Math.min(dWest, dEast);
    // Smooth southern cape rounding near Kanyakumari
    const capeFade = clamp((lat - southTipLat) / 0.22, 0, 1);
    mainlandDist = Math.min(mainlandDist, (lat - southTipLat) * 0.95 + capeFade * 0.45);
  }

  // Northern Sri Lanka (Jaffna Peninsula & Mannar) in SE corner (79.7°E–81.2°E, 7.5°N–9.82°N)
  const lankaCenterLat = 8.35;
  const lankaCenterLng = 80.55;
  const lankaEll =
    1 -
    Math.hypot((lat - lankaCenterLat) / 1.42, (lng - lankaCenterLng) / 0.72);
  const lankaDist = lankaEll * 0.65;

  return Math.max(mainlandDist, lankaDist);
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

function computeElevationFromCoastDist(
  lat: number,
  lng: number,
  coastDist: number,
): number {
  // Smooth ocean bathymetry meeting sea level cleanly at coastDist = 0
  if (coastDist <= 0) {
    const depth = clamp(-coastDist * 1.45, 0, 1.35);
    return -0.012 - Math.pow(depth, 0.92) * 0.68;
  }

  // Smooth coastal rise eliminating staircase jumps along diagonal shorelines
  const shoreFade = smoothstep(0.0, 0.14, coastDist);
  let h = 0.015 + Math.min(0.68, Math.pow(coastDist, 0.78) * 0.8);

  // Western Ghats Spine (Agasthyamalai -> Cardamom -> Anamalai -> Nilgiris -> Coorg)
  // Palghat Gap around 10.76°N cuts clearly across the Western Ghats!
  const ghatsLng = lerp(77.38, 75.35, clamp((lat - 8.3) / 5.5, 0, 1));
  const dPalghat = (lat - 10.76) / 0.24;
  const palghatGap = 1 - 0.78 * Math.exp(-(dPalghat * dPalghat));
  const dGhats = (lng - ghatsLng) / 0.44;
  const ghatsRidge =
    Math.exp(-(dGhats * dGhats)) *
    clamp((lat - 8.2) / 0.5, 0, 1) *
    palghatGap;
  h += ghatsRidge * 2.55 * Math.max(0.2, shoreFade);

  // Named Peak Massifs matching verified Gazetteer elevations
  let peaks = 0;
  peaks += 1.65 * gaussian2D(lat, lng, 8.6163, 77.2457, 0.22, 0.2); // Agasthyamalai / Podhigai (1,868 m)
  peaks += 2.1 * gaussian2D(lat, lng, 10.18, 77.06, 0.32, 0.25); // Anamudi / Cardamom Hills
  peaks += 2.25 * gaussian2D(lat, lng, 11.41, 76.7, 0.32, 0.34); // Nilgiris massif
  peaks += 1.38 * gaussian2D(lat, lng, 11.32, 78.38, 0.22, 0.22); // Kolli Hills (1,403 m)
  peaks += 0.95 * gaussian2D(lat, lng, 12.55, 78.85, 0.35, 0.28); // Javadi / Eastern Ghats
  peaks += 0.82 * gaussian2D(lat, lng, 10.2359, 78.438, 0.14, 0.14); // Parambu Malai (760 m)
  h += peaks * Math.max(0.22, shoreFade);

  // Subtle Deccan / Mysore Plateau uplift in northern Tamilakam
  if (lat > 11.8 && lng < 78.4) {
    h += clamp((lat - 11.8) * 0.32, 0, 0.75) * shoreFade;
  }

  // Carve Major Sangam River Valleys (Kaveri, Vaigai, Thamirabarani)
  const kaveriLat = 10.95 + 0.12 * Math.sin((lng - 77.8) * 2.2);
  if (lng > 77.6 && lng < 79.9) {
    const dKaveri = (lat - kaveriLat) / 0.26;
    const kaveriCarve = Math.exp(-(dKaveri * dKaveri));
    h *= 1 - 0.32 * kaveriCarve;
  }
  const vaigaiLat = 9.95 - (lng - 77.6) * 0.38;
  if (lng > 77.5 && lng < 79.1) {
    const dVaigai = (lat - vaigaiLat) / 0.22;
    const vaigaiCarve = Math.exp(-(dVaigai * dVaigai));
    h *= 1 - 0.25 * vaigaiCarve;
  }

  // Deterministic organic micro-ridge noise
  const n1 = Math.sin(lat * 9.3 + lng * 7.1) * Math.cos(lat * 5.7 - lng * 8.4);
  const n2 = Math.sin(lat * 21.0 - lng * 17.5) * 0.35;
  h += (n1 * 0.14 + n2 * 0.06) * shoreFade;

  return Math.max(0.015, h);
}

/**
 * Deterministic multi-octave relief elevation in world Y units (0 = sea level, ~4.8 = highest Western Ghats peaks).
 */
export function sampleTerrainElevation(lat: number, lng: number, era: EraMode): number {
  const coastDist = getCoastSignedDistance(lat, lng, era);
  return computeElevationFromCoastDist(lat, lng, coastDist);
}

/**
 * Single-pass elevation + coast distance sampler avoiding redundant coast distance calls in terrain mesh loops.
 */
export function sampleTerrainSurfacePoint(
  lat: number,
  lng: number,
  era: EraMode,
  out: { elevation: number; coastDist: number },
): void {
  const coastDist = getCoastSignedDistance(lat, lng, era);
  out.coastDist = coastDist;
  out.elevation = computeElevationFromCoastDist(lat, lng, coastDist);
}

/**
 * Classifies a point on Tamilakam terrain into its dominant Ainthinai biome
 * for natural elevation-banded color-relief shading.
 */
export function classifyTerrainBiome(
  lat: number,
  lng: number,
  elevation: number,
  coastDist: number,
): ThinaiId {
  if (coastDist < 0.22 && elevation < 0.42) return 'neytal';
  if (elevation >= 1.55) return 'kurinji';
  if (elevation >= 0.92) return 'mullai';
  // Semi-arid Kongu / rain-shadow Palai tract between Western Ghats and Kaveri
  const konguArid = gaussian2D(lat, lng, 10.95, 77.75, 0.55, 0.52);
  const ramanathapuramDry = gaussian2D(lat, lng, 9.5, 78.48, 0.38, 0.42);
  if (konguArid > 0.45 || ramanathapuramDry > 0.52) return 'palai';
  return 'marutam';
}

/**
 * Major Sangam rivers as ordered [lat, lng] paths for 3D glowing river courses.
 */
export const SANGAM_RIVERS: { name: string; tamil: string; points: [number, number][] }[] = [
  {
    name: 'Kāvēri',
    tamil: 'காவிரி',
    points: [
      [12.38, 75.52],
      [12.18, 76.65],
      [11.78, 77.78],
      [11.34, 77.73],
      [10.96, 78.18],
      [10.84, 78.68], // Uraiyur
      [10.95, 79.32],
      [11.144, 79.855], // Poompuhar
    ],
  },
  {
    name: 'Vaigai',
    tamil: 'வையை',
    points: [
      [9.72, 77.38],
      [10.02, 77.68],
      [9.93, 78.12], // Madurai
      [9.86, 78.18], // Keezhadi
      [9.58, 78.65],
      [9.355, 78.969], // Alagankulam
    ],
  },
  {
    name: 'Porunai (Thamirabarani)',
    tamil: 'பொருநை',
    points: [
      [8.616, 77.246], // Podhigai
      [8.71, 77.52],
      [8.73, 77.72],
      [8.633, 78.067], // Korkai
    ],
  },
  {
    name: 'Periyāṟu',
    tamil: 'பேரியாறு',
    points: [
      [9.58, 77.15],
      [9.92, 76.82],
      [10.12, 76.45],
      [10.157, 76.209], // Muziris
    ],
  },
  {
    name: 'Noyyal & Amarāvati',
    tamil: 'நொய்யல் · ஆன்பொருநை',
    points: [
      [10.98, 76.82],
      [11.01, 77.58],
      [11.012, 78.16], // Kodumanal
      [10.95, 78.08], // Karur
    ],
  },
];
