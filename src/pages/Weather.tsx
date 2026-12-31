import { useState } from 'react';
import { CloudSun, CloudRain, Sun, Thermometer, Wind, Droplets, Search, AlertTriangle } from 'lucide-react';
import { PageHeader, Notice, Field, Spinner } from '../components/ui';
import { supabase } from '../lib/supabase';
import { farmingAdvisory, weatherLabel, type WeatherResult } from '../lib/weather';

export default function Weather() {
  const [place, setPlace] = useState('');
  const [data, setData] = useState<WeatherResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const search = async (e?: React.FormEvent) => {
    e?.preventDefault();
    const q = place.trim();
    if (q.length < 2) {
      setError('Please enter a city or town name (at least 2 letters).');
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const { data: res, error: fnErr } = await supabase.functions.invoke('agriweather', {
        method: 'GET',
      }).catch(() => ({ data: null as unknown, error: { message: 'invoke failed' } }));
      void res; void fnErr;
      // supabase.functions.invoke does not support query strings cleanly; use fetch
      const url = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/agriweather?place=${encodeURIComponent(q)}`;
      const response = await fetch(url, {
        headers: { Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}` },
      });
      if (!response.ok) {
        const body = await response.json().catch(() => ({ error: 'Request failed' }));
        throw new Error(body.error ?? `Weather request failed (${response.status})`);
      }
      const body: WeatherResult = await response.json();
      if (!body?.current || !Array.isArray(body.forecast)) {
        throw new Error('Weather service returned an unexpected response.');
      }
      setData(body);
    } catch (err) {
      setData(null);
      setError(err instanceof Error ? err.message : 'Could not fetch weather right now.');
    }
    setLoading(false);
  };

  const advisory = data ? farmingAdvisory(data) : null;

  return (
    <div className="space-y-6">
      <PageHeader title="Weather & Farming Advisory" subtitle="Live conditions with crop-specific guidance" icon={CloudSun} />

      <div className="card p-5">
        <form onSubmit={search} className="flex flex-col gap-3 sm:flex-row sm:items-end">
          <div className="flex-1">
            <Field label="Location" hint="City, town or district name — India and worldwide">
              <input
                className="input"
                type="text"
                placeholder="e.g. Nashik, Lucknow, Guntur"
                value={place}
                maxLength={80}
                onChange={(e) => setPlace(e.target.value)}
              />
            </Field>
          </div>
          <button className="btn-primary" type="submit" disabled={loading}>
            <Search size={16} /> {loading ? 'Checking…' : 'Get Weather'}
          </button>
        </form>
      </div>

      {error && <Notice kind="error">{error}</Notice>}

      {loading && <Spinner label="Fetching live weather…" />}

      {data && !loading && advisory && (
        <>
          <div className="card overflow-hidden">
            <div className="bg-gradient-to-r from-emerald-600 to-sky-600 p-6 text-white">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-medium text-white/80">
                    {data.location.name}
                    {data.location.region ? `, ${data.location.region}` : ''} · {data.location.country}
                  </p>
                  <p className="mt-2 text-5xl font-bold">
                    {data.current.temperature !== null ? Math.round(data.current.temperature) : '–'}°C
                  </p>
                  <p className="mt-1 text-white/90">{weatherLabel(data.current.weatherCode)}</p>
                </div>
                <div className="grid grid-cols-3 gap-4 text-center">
                  <Metric icon={Droplets} label="Humidity" value={data.current.humidity !== null ? `${data.current.humidity}%` : '–'} />
                  <Metric icon={Wind} label="Wind" value={data.current.windSpeed !== null ? `${data.current.windSpeed} km/h` : '–'} />
                  <Metric icon={CloudRain} label="Rain now" value={data.current.precipitation !== null ? `${data.current.precipitation} mm` : '–'} />
                </div>
              </div>
            </div>
            <div className="p-4 text-xs text-slate-400">
              Live data from Open-Meteo, fetched just now through a secure server function.
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
            {data.forecast.map((d) => (
              <div key={d.date} className="card p-4 text-center">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                  {new Date(d.date + 'T00:00:00').toLocaleDateString('en-IN', { weekday: 'short' })}
                </p>
                <Sun size={20} className="mx-auto mt-2 text-amber-500" />
                <p className="mt-2 text-sm font-bold">
                  {d.maxTemp !== null ? Math.round(d.maxTemp) : '–'}° / {d.minTemp !== null ? Math.round(d.minTemp) : '–'}°
                </p>
                <p className="mt-1 text-xs text-sky-600 dark:text-sky-400">
                  {d.rainProb !== null ? `${d.rainProb}% rain` : '—'}
                </p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
            <div className="card p-5">
              <h2 className="flex items-center gap-2 font-bold">
                <AlertTriangle size={17} className="text-amber-500" />
                Farming alerts
              </h2>
              <div className="mt-3 space-y-2.5">
                {advisory.alerts.map((a, i) => (
                  <Notice key={i} kind={a.kind === 'danger' ? 'error' : a.kind === 'warning' ? 'warning' : 'info'}>
                    {a.text}
                  </Notice>
                ))}
              </div>
            </div>
            <div className="card p-5 space-y-4">
              <div>
                <h2 className="flex items-center gap-2 font-bold">
                  <Droplets size={17} className="text-sky-500" /> Irrigation guidance
                </h2>
                <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300">{advisory.irrigation}</p>
              </div>
              <div>
                <h2 className="flex items-center gap-2 font-bold">
                  <Thermometer size={17} className="text-rose-500" /> Spraying conditions
                </h2>
                <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300">{advisory.spraying}</p>
              </div>
              <div>
                <h2 className="font-bold">General precautions</h2>
                <ul className="mt-1.5 space-y-1">
                  {advisory.general.map((g, i) => (
                    <li key={i} className="text-sm text-slate-600 dark:text-slate-300">• {g}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </>
      )}

      {!data && !loading && !error && (
        <div className="card grid place-items-center p-10 text-center text-slate-400">
          <div>
            <CloudSun size={40} className="mx-auto text-sky-300 dark:text-sky-700" />
            <p className="mt-3 max-w-xs text-sm">
              Search any city to see live weather, a 5-day outlook, and farming-specific alerts.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

function Metric({ icon: Icon, label, value }: { icon: typeof Wind; label: string; value: string }) {
  return (
    <div>
      <Icon size={18} className="mx-auto text-white/70" />
      <p className="mt-1.5 text-lg font-bold">{value}</p>
      <p className="text-xs text-white/70">{label}</p>
    </div>
  );
}
