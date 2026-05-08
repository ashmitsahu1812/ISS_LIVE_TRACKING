import { useState, useEffect, useCallback, useRef } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import type { ISSPosition, ISSDataState } from '../types/iss';
import { getLocationName } from '../lib/geoLookup';

// Proxied through Vite dev server → avoids browser mixed-content block
const ISS_API = '/iss-api/iss-now.json';

// Space Devs — HTTPS, free, no key needed
const ASTROS_API =
  'https://lldev.thespacedevs.com/2.2.0/astronaut/?in_space=true&format=json&limit=20';

// Haversine formula — distance in km
const haversineDistance = (
  lat1: number, lon1: number,
  lat2: number, lon2: number
): number => {
  const R = 6371;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
};

// Exponential backoff delays (ms) for 429 responses
const BACKOFF = [15000, 30000, 60000, 120000];

export const useISSData = () => {
  const [state, setState] = useState<ISSDataState>({
    currentPosition: null,
    trajectory: [],
    astronauts: [],
    peopleCount: 0,
    loading: true,
    error: null,
  });

  const lastPositionRef = useRef<ISSPosition | null>(null);
  const isFirstFetch = useRef(true);
  const retryCountRef = useRef(0);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const scheduleNext = useCallback((delayMs: number) => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    intervalRef.current = setInterval(fetchISSLocation, delayMs);
  }, []); // eslint-disable-line

  const fetchISSLocation = useCallback(async () => {
    try {
      const response = await axios.get(ISS_API, { timeout: 10000 });
      const { latitude, longitude } = response.data.iss_position;
      const timestamp: number = response.data.timestamp;
      const lat = parseFloat(latitude);
      const lon = parseFloat(longitude);

      // Speed via Haversine
      let speed = 27600;
      if (lastPositionRef.current) {
        const dist = haversineDistance(
          lastPositionRef.current.latitude,
          lastPositionRef.current.longitude,
          lat, lon
        );
        const timeDiff = (timestamp - lastPositionRef.current.timestamp) / 3600;
        if (timeDiff > 0) speed = dist / timeDiff;
      }

      // Local geo lookup — no external API, no rate limits, no bans
      const locationName = getLocationName(lat, lon);

      const newPos: ISSPosition = { latitude: lat, longitude: lon, timestamp, speed, locationName };

      setState(prev => ({
        ...prev,
        currentPosition: newPos,
        trajectory: [...prev.trajectory, newPos].slice(-30),
        loading: false,
        error: null,
      }));

      lastPositionRef.current = newPos;
      retryCountRef.current = 0;

      // Back to normal 15s interval after recovery
      scheduleNext(15000);

      if (isFirstFetch.current) {
        toast.success('ISS location acquired!', { autoClose: 2000 });
        isFirstFetch.current = false;
      }
    } catch (err: any) {
      const is429 = err?.response?.status === 429;
      const delay = BACKOFF[Math.min(retryCountRef.current, BACKOFF.length - 1)];
      retryCountRef.current += 1;

      setState(prev => ({
        ...prev,
        error: is429
          ? `Rate limited. Retrying in ${delay / 1000}s...`
          : 'ISS fetch failed. Retrying...',
        loading: false,
      }));

      if (retryCountRef.current === 1) {
        toast.error(
          is429
            ? `ISS API rate limited. Backing off ${delay / 1000}s.`
            : 'ISS data fetch failed. Retrying...',
          { autoClose: 4000 }
        );
      }

      // Back off — slow down polling on errors
      scheduleNext(delay);
    }
  }, [scheduleNext]);

  const fetchAstronauts = useCallback(async () => {
    try {
      const response = await axios.get(ASTROS_API, { timeout: 10000 });
      const people = (response.data.results || [])
        .filter((p: any) => p.type?.name !== 'Non-Human')
        .map((p: any) => ({
          name: p.name,
          craft: p.agency?.abbrev || p.agency?.name || 'Unknown',
        }));
      setState(prev => ({ ...prev, astronauts: people, peopleCount: people.length }));
    } catch {
      // non-critical
    }
  }, []);

  useEffect(() => {
    fetchISSLocation();
    fetchAstronauts();
    intervalRef.current = setInterval(fetchISSLocation, 15000);
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [fetchISSLocation, fetchAstronauts]);

  const refetch = useCallback(() => {
    toast.info('Syncing ISS data...', { autoClose: 1500 });
    fetchISSLocation();
  }, [fetchISSLocation]);

  return { ...state, refetch };
};
