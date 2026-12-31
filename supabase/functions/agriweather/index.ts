// AgriWeather edge function: proxies the free Open-Meteo API (no API key needed)
// so the frontend never depends on a third-party endpoint directly.

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Client-Info, Apikey',
};

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });
}

interface GeoResult {
  name: string;
  latitude: number;
  longitude: number;
  country?: string;
  admin1?: string;
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  try {
    const url = new URL(req.url);
    const place = url.searchParams.get('place');
    if (!place || place.trim().length < 2) {
      return json({ error: 'Provide a ?place= search term (city or town name).' }, 400);
    }

    // geocode via Open-Meteo's free geocoding API
    const geoRes = await fetch(
      `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(place.trim())}&count=5&language=en&format=json`,
    );
    if (!geoRes.ok) {
      return json({ error: `Geocoding failed (${geoRes.status})` }, 502);
    }
    const geo = await geoRes.json();
    const results: GeoResult[] = geo?.results ?? [];
    if (results.length === 0) {
      return json({ error: `No location found for "${place}". Try a nearby larger town.` }, 404);
    }
    const loc = results[0];

    const wRes = await fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${loc.latitude}&longitude=${loc.longitude}` +
        `&current=temperature_2m,relative_humidity_2m,wind_speed_10m,precipitation,weather_code` +
        `&daily=temperature_2m_max,temperature_2m_min,precipitation_sum,precipitation_probability_max` +
        `&timezone=auto&forecast_days=5`,
    );
    if (!wRes.ok) {
      return json({ error: `Weather provider failed (${wRes.status})` }, 502);
    }
    const w = await wRes.json();

    const d = w.daily;
    const forecast = (d?.time ?? []).map((t: string, i: number) => ({
      date: t,
      maxTemp: d.temperature_2m_max?.[i] ?? null,
      minTemp: d.temperature_2m_min?.[i] ?? null,
      rainMm: d.precipitation_sum?.[i] ?? null,
      rainProb: d.precipitation_probability_max?.[i] ?? null,
    }));

    return json({
      source: 'open-meteo-live',
      location: {
        name: loc.name,
        region: loc.admin1 ?? '',
        country: loc.country ?? '',
        latitude: loc.latitude,
        longitude: loc.longitude,
      },
      current: {
        temperature: w.current?.temperature_2m ?? null,
        humidity: w.current?.relative_humidity_2m ?? null,
        windSpeed: w.current?.wind_speed_10m ?? null,
        precipitation: w.current?.precipitation ?? null,
        weatherCode: w.current?.weather_code ?? null,
      },
      forecast,
    });
  } catch (err) {
    return json({ error: err instanceof Error ? err.message : 'Unexpected error' }, 500);
  }
});
