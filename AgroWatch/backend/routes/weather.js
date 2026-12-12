const express = require('express');
const router = express.Router();
const pool = require('../config/db');
const axios = require('axios');
const { generateWeatherAdvisories } = require('../services/advisoryEngine');

async function fetchWeatherForLocation(city = 'Bhopal') {
  let geoData;
  try {
    const geoRes = await axios.get(
      `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`,
      { timeout: 5000 }
    );
    geoData = geoRes.data;
  } catch (err) {
    console.log('Geocoding API failed, using DB fallback');
  }

  if (!geoData || !geoData.results || geoData.results.length === 0) {
    const [dbForecasts] = await pool.query(
      'SELECT * FROM weather WHERE location LIKE ? ORDER BY id DESC LIMIT 7',
      [`%${city}%`]
    );
    if (dbForecasts.length > 0) return dbForecasts;

    const [anyForecasts] = await pool.query('SELECT * FROM weather ORDER BY id DESC LIMIT 7');
    return anyForecasts.map((f, i) => ({
      ...f,
      day: i === 0 ? 'Today' : i === 1 ? 'Tomorrow' : `Day ${i + 1}`,
      precip_prob: f.condition_text?.toLowerCase().includes('rain') ? 70 : 15
    }));
  }

  const { latitude, longitude, name } = geoData.results[0];

  const weatherRes = await axios.get(
    `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max,precipitation_sum,windspeed_10m_max,uv_index_max,sunrise,sunset&hourly=relative_humidity_2m&timezone=auto`,
    { timeout: 5000 }
  );

  const daily = weatherRes.data.daily;
  const hourlyHumidity = weatherRes.data.hourly?.relative_humidity_2m || [];

  return daily.time.map((timeStr, idx) => {
    let dayName = new Date(timeStr).toLocaleDateString('en-US', { weekday: 'long' });
    if (idx === 0) dayName = 'Today';
    else if (idx === 1) dayName = 'Tomorrow';

    const humiditySlice = hourlyHumidity.slice(idx * 24, (idx + 1) * 24);
    const avgHumidity = humiditySlice.length
      ? Math.round(humiditySlice.reduce((a, b) => a + b, 0) / humiditySlice.length)
      : 60;

    return {
      id: idx + 1,
      location: name,
      forecast_date: timeStr,
      day: dayName,
      temperature: daily.temperature_2m_max[idx],
      temp_min: daily.temperature_2m_min ? daily.temperature_2m_min[idx] : null,
      condition_text:
        daily.precipitation_probability_max[idx] > 50
          ? 'Rain'
          : daily.precipitation_probability_max[idx] > 20
          ? 'Cloudy'
          : 'Sunny',
      humidity: avgHumidity,
      wind_speed: daily.windspeed_10m_max[idx],
      precip_prob: daily.precipitation_probability_max[idx],
      precipitation_mm: daily.precipitation_sum ? daily.precipitation_sum[idx] : 0,
      uv_index: daily.uv_index_max ? daily.uv_index_max[idx] : null,
      sunrise: daily.sunrise ? daily.sunrise[idx] : null,
      sunset: daily.sunset ? daily.sunset[idx] : null
    };
  });
}

// ==================
// GET WEATHER FORECASTS
// ==================
router.get('/', async (req, res) => {
  try {
    const city = req.query.location || 'Bhopal';
    const forecasts = await fetchWeatherForLocation(city);

    if (!forecasts || forecasts.length === 0) {
      return res.status(404).json({
        message: 'Location not found and no local data available'
      });
    }

    res.json(forecasts);
  } catch (error) {
    console.error('Get weather error:', error.message);
    res.status(500).json({ message: 'Server error fetching weather' });
  }
});

// ==================
// GET WEATHER + SMART AGRICULTURAL ADVISORY
// ==================
router.get('/advisory', async (req, res) => {
  try {
    const city = req.query.location || 'Bhopal';
    const crop = req.query.crop || '';
    const forecasts = await fetchWeatherForLocation(city);

    let latestSoil = null;
    try {
      const [soilRows] = await pool.query(
        'SELECT * FROM soil_data WHERE location LIKE ? ORDER BY id DESC LIMIT 1',
        [`%${city}%`]
      );
      latestSoil = soilRows[0] || null;
    } catch (e) {}

    const advisories = generateWeatherAdvisories(forecasts, crop, latestSoil);
    res.json({ location: forecasts[0]?.location || city, forecasts, latestSoil, advisories });
  } catch (error) {
    console.error('Get weather advisory error:', error.message);
    res.status(500).json({ message: 'Server error generating advisory' });
  }
});

module.exports = router;