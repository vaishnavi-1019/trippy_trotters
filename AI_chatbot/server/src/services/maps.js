export async function calculateRoute(origin, destination) {
  const key = process.env.GOOGLE_MAPS_API_KEY;
  if (!key) throw Object.assign(new Error('Map provider is not configured.'), { statusCode: 503 });
  const params = new URLSearchParams({ origin, destination, key });
  const response = await fetch(`https://maps.googleapis.com/maps/api/directions/json?${params}`);
  if (!response.ok) throw Object.assign(new Error('Map provider unavailable.'), { statusCode: 502 });
  const data = await response.json();
  const leg = data.routes?.[0]?.legs?.[0];
  if (!leg) throw Object.assign(new Error('No route found.'), { statusCode: 404 });
  return { distance: leg.distance, duration: leg.duration, startAddress: leg.start_address, endAddress: leg.end_address };
}

export async function getWeather(latitude, longitude, startDate, endDate) {
  const key = process.env.OPENWEATHER_API_KEY;
  if (!key) throw Object.assign(new Error('Weather provider is not configured.'), { statusCode: 503 });
  const params = new URLSearchParams({ lat: latitude, lon: longitude, appid: key, units: 'metric' });
  const response = await fetch(`https://api.openweathermap.org/data/2.5/forecast?${params}`);
  if (!response.ok) throw Object.assign(new Error('Weather provider unavailable.'), { statusCode: 502 });
  const data = await response.json();
  return { city: data.city?.name, dates: { startDate, endDate }, forecast: data.list?.slice(0, 16) || [] };
}
