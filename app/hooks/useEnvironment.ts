import { useEffect, useState } from 'react';
import { emptyEnvironment, type Environment, type Location } from '../../lib/domain';

const refreshInterval = 5 * 60 * 1000;
const unavailable = emptyEnvironment();

/**
 * Polls live environmental air quality and weather snapshots for a location while the tab is visible.
 * @param location Selected geographic coordinates and name
 * @param enabled Whether live polling should be active
 * @returns Current telemetry snapshot, loading flag, and manual refresh trigger
 */
export function useEnvironment(location: Location, enabled: boolean) {
  const [reading, setReading] = useState<{ query: string; data: Environment } | null>(null);
  const [pending, setPending] = useState(false);
  const [revision, setRevision] = useState(0);
  const query = new URLSearchParams({
    name: location.name, lat: String(location.lat), lon: String(location.lon),
  }).toString();

  useEffect(() => {
    if (!enabled) return;
    const controller = new AbortController();
    let running = false;
    let lastAttempt = 0;

    async function load() {
      if (running || document.hidden) return;
      running = true;
      lastAttempt = Date.now();
      setPending(true);
      try {
        const response = await fetch('/api/environment?' + query, { signal: controller.signal });
        if (!response.ok) throw new Error('Environmental data unavailable');
        const data: Environment = await response.json();
        if (!controller.signal.aborted) setReading({ query, data });
      } catch {
        if (!controller.signal.aborted) setReading({ query, data: unavailable });
      } finally {
        running = false;
        if (!controller.signal.aborted) setPending(false);
      }
    }

    function refreshOnReturn() {
      if (Date.now() - lastAttempt >= refreshInterval) void load();
    }

    const initial = window.setTimeout(load, 0);
    const interval = window.setInterval(load, refreshInterval);
    document.addEventListener('visibilitychange', refreshOnReturn);
    return () => {
      controller.abort();
      window.clearTimeout(initial);
      window.clearInterval(interval);
      document.removeEventListener('visibilitychange', refreshOnReturn);
    };
  }, [enabled, query, revision]);

  const matchesLocation = reading?.query === query;
  return {
    air: matchesLocation ? reading.data : unavailable,
    loading: enabled && (pending || !matchesLocation),
    reload: () => setRevision(value => value + 1),
  };
}
