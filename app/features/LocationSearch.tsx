import { useState } from 'react';
import { Info, LocateFixed, Search } from 'lucide-react';
import { type Location } from '../../lib/domain';

/**
 * Geographic location lookup form supporting global city search and browser GPS geolocation.
 */
export function LocationSearch({
  demo,
  onSelect,
  onStatus,
}: {
  demo: boolean;
  onSelect: (location: Location) => void;
  onStatus: (message: string) => void;
}) {
  const [city, setCity] = useState('');
  const [matches, setMatches] = useState<(Location & { id: number })[]>([]);
  const [busy, setBusy] = useState(false);

  async function search() {
    if (busy || city.trim().length < 2) return;
    setBusy(true);
    setMatches([]);
    onStatus('Searching worldwide cities…');
    try {
      const response = await fetch('/api/locations?' + new URLSearchParams({ q: city }));
      if (!response.ok) throw new Error();
      const locations = await response.json();
      setMatches(locations);
      onStatus(
        locations.length
          ? 'Select a city from the list below and save.'
          : 'No matching cities found.'
      );
    } catch {
      onStatus('City lookup is temporarily unavailable. You may use your device location.');
    } finally {
      setBusy(false);
    }
  }

  function locate() {
    if (!navigator.geolocation) {
      onStatus('Device location is not supported by this browser.');
      return;
    }
    setBusy(true);
    onStatus('Requesting device location…');
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        onSelect({
          name: 'Device Location (GPS)',
          lat: Number(coords.latitude.toFixed(4)),
          lon: Number(coords.longitude.toFixed(4)),
        });
        setMatches([]);
        onStatus('Device coordinates captured. Save your profile to apply.');
        setBusy(false);
      },
      () => {
        onStatus('Location permission was denied or timed out. Search for a city instead.');
        setBusy(false);
      },
      { timeout: 9000 }
    );
  }

  if (demo) {
    return (
      <p className="banner">
        <Info size={16} aria-hidden="true" /> Demo mode is pinned to the New Delhi winter smog scenario. Exit demo from the top bar to select your own location.
      </p>
    );
  }

  return (
    <>
      <form
        className="search-form"
        onSubmit={e => {
          e.preventDefault();
          void search();
        }}
      >
        <label className="sr-only" htmlFor="city-search">
          Search location
        </label>
        <input
          id="city-search"
          aria-label="Search city name"
          placeholder="Search city (e.g., Delhi, London, Tokyo, New York)..."
          maxLength={80}
          value={city}
          onChange={e => setCity(e.target.value)}
        />
        <button className="btn secondary" type="submit" disabled={busy || city.trim().length < 2}>
          <Search size={16} aria-hidden="true" /> Search City
        </button>
        <button className="btn secondary" type="button" onClick={locate} disabled={busy}>
          <LocateFixed size={16} aria-hidden="true" /> Use GPS Location
        </button>
      </form>

      {matches.length > 0 && (
        <div className="result-list" role="region" aria-label="Matching cities">
          {matches.map(({ id, ...match }) => (
            <button
              type="button"
              className="btn secondary"
              key={id}
              onClick={() => {
                onSelect(match);
                setMatches([]);
                onStatus(`Selected ${match.name}. Click 'Save family profile' below.`);
              }}
            >
              {match.name}
            </button>
          ))}
        </div>
      )}
    </>
  );
}
