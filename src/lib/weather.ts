export interface WeatherNow {
  temperature: number | null;
  humidity: number | null;
  windSpeed: number | null;
  precipitation: number | null;
  weatherCode: number | null;
}

export interface WeatherDay {
  date: string;
  maxTemp: number | null;
  minTemp: number | null;
  rainMm: number | null;
  rainProb: number | null;
}

export interface WeatherResult {
  source: string;
  location: {
    name: string;
    region: string;
    country: string;
    latitude: number;
    longitude: number;
  };
  current: WeatherNow;
  forecast: WeatherDay[];
}

// WMO weather code → description + emoji-free label
export function weatherLabel(code: number | null): string {
  if (code === null) return 'Unknown';
  if (code === 0) return 'Clear sky';
  if (code <= 2) return 'Partly cloudy';
  if (code === 3) return 'Overcast';
  if (code <= 48) return 'Foggy';
  if (code <= 57) return 'Drizzle';
  if (code <= 67) return 'Rain';
  if (code <= 77) return 'Snow';
  if (code <= 82) return 'Heavy rain showers';
  if (code <= 86) return 'Snow showers';
  if (code <= 99) return 'Thunderstorm';
  return 'Unsettled';
}

export function weatherCode(code: number | null): string {
  if (code === null) return '❓';
  if (code === 0) return '☀️';
  if (code <= 2) return '🌤️';
  if (code === 3) return '☁️';
  if (code <= 48) return '🌫️';
  if (code <= 67) return '🌧️';
  if (code <= 77) return '🌨️';
  if (code <= 82) return '🌧️';
  if (code <= 86) return '🌨️';
  return '⛈️';
}

export interface FarmingAdvisory {
  alerts: { kind: 'info' | 'warning' | 'danger'; text: string }[];
  irrigation: string;
  spraying: string;
  general: string[];
}

export function farmingAdvisory(w: WeatherResult): FarmingAdvisory {
  const alerts: FarmingAdvisory['alerts'] = [];
  const cur = w.current;
  const next = w.forecast.slice(0, 3);

  const heavyRain = next.filter((d) => (d.rainMm ?? 0) >= 20);
  const rainProb = next.reduce((m, d) => Math.max(m, d.rainProb ?? 0), 0);
  const maxTemp = next.reduce((m, d) => Math.max(m, d.maxTemp ?? 0), 0);
  const minTemp = next.reduce((m, d) => Math.min(m, d.minTemp ?? 999), 999);

  if (heavyRain.length > 0)
    alerts.push({
      kind: 'warning',
      text: `Heavy rain expected (${heavyRain.map((d) => `${d.rainMm} mm`).join(', ')} in the next days) — postpone urea/pesticide spraying, open field drainage.`,
    });
  if (rainProb >= 60 && heavyRain.length === 0)
    alerts.push({
      kind: 'info',
      text: `${rainProb}% chance of rain this week — you can likely skip the next irrigation.`,
    });
  if (maxTemp >= 40)
    alerts.push({
      kind: 'danger',
      text: `Heat wave risk: up to ${maxTemp}°C. Irrigate early morning, spray 2% KNO₃ on crops, avoid midday field work.`,
    });
  if (minTemp <= 4)
    alerts.push({
      kind: 'warning',
      text: `Frost risk: nights down to ${minTemp}°C. Light evening irrigation protects crops; cover nursery plants.`,
    });
  if ((cur.windSpeed ?? 0) >= 30)
    alerts.push({
      kind: 'warning',
      text: 'Strong winds forecast — postpone spraying (drift) and stake tall crops.',
    });
  if (alerts.length === 0)
    alerts.push({ kind: 'info', text: 'No significant weather risks for farming in the next few days.' });

  const irrigation =
    rainProb >= 60
      ? 'Skip planned irrigation — rain probability is high.'
      : (cur.humidity ?? 50) < 40
        ? 'Low humidity increases evaporation — irrigate early morning or evening.'
        : 'Normal irrigation schedule is fine this week.';

  const spraying =
    (cur.windSpeed ?? 0) >= 20
      ? 'Windy — avoid spraying now; droplets drift away from target.'
      : rainProb >= 50
        ? 'Rain likely — spray at least 24h before expected rain or it washes off.'
        : 'Good conditions for spraying in early morning, low-wind hours.';

  const general: string[] = [];
  if ((cur.humidity ?? 0) >= 80)
    general.push('High humidity favours fungal diseases — scout for rust/blight and keep ventilation good.');
  if ((cur.temperature ?? 0) >= 35)
    general.push('Heat stress: ensure livestock shade and extra water too.');
  if (minTemp <= 10 && minTemp > 4)
    general.push('Cool nights slow wheat growth — nothing to do, just monitor.');
  if (general.length === 0)
    general.push('Conditions are favourable for regular field work this week.');

  return { alerts, irrigation, spraying, general };
}
