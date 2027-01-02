import { env } from '../../../config/env.js';

/**
 * How far a driver really is from a pickup, by road.
 *
 * A driver across a river can be 3 km away in a straight line and 9 km by
 * road. Dispatch used the straight line, so such drivers were offered rides
 * well outside the admin's search range. Everything here works on road
 * distance: Google first, OSRM when Google fails, and the straight line only
 * when neither answers, so a routing outage never stops dispatch.
 */

const GOOGLE_MATRIX_URL = 'https://routes.googleapis.com/distanceMatrix/v2:computeRouteMatrix';
const OSRM_TABLE_URL = 'https://router.project-osrm.org/table/v1/driving';
const LOOKUP_TIMEOUT_MS = 2500;
/// After a Google failure, skip it this long instead of waiting on every search.
const GOOGLE_COOLDOWN_MS = 60 * 1000;
/// Keyed on the driver's position (~11 m), so a driver who moves gets a fresh
/// figure and a parked one is not paid for again on every retry.
const PAIR_TTL_MS = 10 * 60 * 1000;
const PAIR_CACHE_MAX = 5000;

/// A driver keeps moving between the offer and the tap on Accept, so accepting
/// is allowed a little beyond the search range.
const ACCEPT_RANGE_FACTOR = 1.5;
/// A straight-line figure is ranked as if the road were this much longer, so a
/// guess does not jump ahead of a known road distance.
const STRAIGHT_LINE_ROAD_FACTOR = 1.3;

const pairCache = new Map();
let googleDownUntil = 0;

const isPair = (point) =>
  Array.isArray(point) && point.length === 2 && point.every((value) => Number.isFinite(Number(value)));

export const straightLineMeters = (from, to) => {
  if (!isPair(from) || !isPair(to)) return null;

  const [fromLng, fromLat] = from.map(Number);
  const [toLng, toLat] = to.map(Number);
  const toRadians = (deg) => (deg * Math.PI) / 180;
  const a = Math.sin(toRadians(toLat - fromLat) / 2) ** 2
    + Math.cos(toRadians(fromLat)) * Math.cos(toRadians(toLat)) * Math.sin(toRadians(toLng - fromLng) / 2) ** 2;

  return 6371000 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
};

const fetchJson = async (url, options = {}) => {
  const response = await fetch(url, { ...options, signal: AbortSignal.timeout(LOOKUP_TIMEOUT_MS) });
  if (!response.ok) throw new Error(`responded ${response.status}`);
  return response.json();
};

const toWaypoint = ([lng, lat]) => ({
  waypoint: { location: { latLng: { latitude: Number(lat), longitude: Number(lng) } } },
});

const fromGoogle = async (origins, destination) => {
  const body = await fetchJson(GOOGLE_MATRIX_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Goog-Api-Key': env.googleMapsApiKey,
      'X-Goog-FieldMask': 'originIndex,status,condition,distanceMeters',
    },
    body: JSON.stringify({
      origins: origins.map(toWaypoint),
      destinations: [toWaypoint(destination)],
      travelMode: 'DRIVE',
      routingPreference: 'TRAFFIC_UNAWARE',
    }),
  });
  if (!Array.isArray(body)) throw new Error('returned no matrix');

  const meters = origins.map(() => null);
  for (const element of body) {
    // Google leaves out fields that are zero, index 0 included.
    const index = Number(element?.originIndex ?? 0);
    if (!element?.status?.code && element?.condition === 'ROUTE_EXISTS' && index in meters) {
      meters[index] = Number(element.distanceMeters ?? 0);
    }
  }
  return meters;
};

const fromOsrm = async (origins, destination) => {
  const points = [...origins, destination].map(([lng, lat]) => `${Number(lng)},${Number(lat)}`).join(';');
  const sources = origins.map((_, index) => index).join(';');
  const body = await fetchJson(
    `${OSRM_TABLE_URL}/${points}?sources=${sources}&destinations=${origins.length}&annotations=distance`,
  );
  if (body?.code !== 'Ok' || !Array.isArray(body.distances)) throw new Error('returned no table');

  return origins.map((_, row) => {
    const value = body.distances[row]?.[0];
    return Number.isFinite(value) ? value : null;
  });
};

const lookUpRoadMeters = async (origins, destination) => {
  if (env.googleMapsApiKey && Date.now() >= googleDownUntil) {
    try {
      return await fromGoogle(origins, destination);
    } catch (error) {
      googleDownUntil = Date.now() + GOOGLE_COOLDOWN_MS;
      console.warn('[pickup-distance] Google failed, using OSRM for a minute:', error?.message || error);
    }
  }

  try {
    return await fromOsrm(origins, destination);
  } catch (error) {
    console.warn('[pickup-distance] no road distance, using straight line:', error?.message || error);
    return origins.map(() => null);
  }
};

const pairKey = (origin, destination) =>
  [...origin, ...destination].map((value) => Number(value).toFixed(4)).join(',');

/**
 * Distance from each driver's live position to the pickup, keyed by driver id:
 * `{ meters, source: 'road' | 'straight' }`. One lookup for all drivers, and
 * never throws. Drivers with no position are left out.
 */
export const resolvePickupDistances = async (pickupCoords, drivers = []) => {
  const distances = new Map();
  if (!isPair(pickupCoords)) return distances;

  const now = Date.now();
  const missing = [];

  for (const driver of drivers) {
    const origin = driver?.location?.coordinates;
    const straight = straightLineMeters(origin, pickupCoords);
    if (straight === null) continue;

    const id = String(driver._id);
    const cached = pairCache.get(pairKey(origin, pickupCoords));
    if (cached && cached.expiresAt > now) {
      distances.set(id, { meters: cached.meters, source: 'road' });
    } else {
      distances.set(id, { meters: Math.round(straight), source: 'straight' });
      missing.push({ id, origin });
    }
  }

  if (missing.length) {
    const roadMeters = await lookUpRoadMeters(missing.map((entry) => entry.origin), pickupCoords);
    missing.forEach(({ id, origin }, index) => {
      if (roadMeters[index] === null) return;
      const meters = Math.round(roadMeters[index]);
      distances.set(id, { meters, source: 'road' });
      pairCache.set(pairKey(origin, pickupCoords), { meters, expiresAt: now + PAIR_TTL_MS });
    });
    // Maps keep insertion order, so this drops the oldest entries.
    for (const key of pairCache.keys()) {
      if (pairCache.size <= PAIR_CACHE_MAX) break;
      pairCache.delete(key);
    }
  }

  return distances;
};

/// Drivers inside the range by road, nearest first. Drivers already outside it
/// in a straight line are dropped without paying for a lookup: the road is
/// never shorter.
export const keepDriversInRange = async ({ pickupCoords, drivers = [], rangeMeters }) => {
  const candidates = drivers.filter((driver) => {
    const straight = straightLineMeters(driver?.location?.coordinates, pickupCoords);
    return straight !== null && straight <= rangeMeters;
  });
  if (!candidates.length) return [];

  const distances = await resolvePickupDistances(pickupCoords, candidates);
  const rank = ({ meters, source }) => (source === 'road' ? meters : meters * STRAIGHT_LINE_ROAD_FACTOR);

  return candidates
    .map((driver) => ({ driver, distance: distances.get(String(driver._id)) }))
    .filter(({ distance }) => distance && distance.meters <= rangeMeters)
    .sort((left, right) => rank(left.distance) - rank(right.distance))
    .map(({ driver }) => driver);
};

/// Whether the driver's current position is too far from the pickup to take
/// the ride. An unknown position is never refused.
export const isTooFarToAccept = async ({ pickupCoords, driver, rangeMeters }) => {
  const limit = rangeMeters * ACCEPT_RANGE_FACTOR;
  const straight = straightLineMeters(driver?.location?.coordinates, pickupCoords);
  if (straight === null || !(limit > 0)) return false;
  if (straight > limit) return true;

  const distance = (await resolvePickupDistances(pickupCoords, [driver])).get(String(driver._id));
  return distance.meters > limit;
};
