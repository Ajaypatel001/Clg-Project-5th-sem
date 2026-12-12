/**
 * Rule-based Smart Agricultural Advisory & AgroBot Engine.
 * Evaluates weather, soil moisture/pH, and crop context to produce actionable guidance.
 */

function generateWeatherAdvisories(forecasts = [], crop = '', latestSoil = null) {
  const advisories = [];
  const today = forecasts[0];
  const highRainDay = forecasts.find(f => Number(f.precip_prob || 0) >= 60);
  const hotDay = forecasts.find(f => Number(f.temperature || 0) >= 38);
  const coldDay = forecasts.find(f => Number(f.temperature || 20) <= 6);
  const windyDay = forecasts.find(f => Number(f.wind_speed || 0) >= 25);

  if (highRainDay) {
    advisories.push({
      id: 'rain-warning',
      severity: 'high',
      category: 'Spraying & Drainage',
      title: `Rain Alert (${highRainDay.day})`,
      message: `${highRainDay.precip_prob}% rain probability on ${highRainDay.day}. Avoid foliar pesticide/fertilizer spraying and clear field drainage channels.`
    });
  } else {
    advisories.push({
      id: 'spray-window',
      severity: 'low',
      category: 'Field Operations',
      title: 'Optimal Spraying Window',
      message: 'Low precipitation risk over the next 48 hours. Ideal window for scheduled nutrient spraying and weeding.'
    });
  }

  if (hotDay) {
    advisories.push({
      id: 'heat-stress',
      severity: 'medium',
      category: 'Heat Management',
      title: `High Temperature Alert (${hotDay.temperature}°C)`,
      message: 'Irrigate during early morning or late evening to minimize evaporation loss and apply light organic mulching.'
    });
  }

  if (coldDay) {
    advisories.push({
      id: 'frost-risk',
      severity: 'high',
      category: 'Frost Protection',
      title: 'Low Temperature / Frost Risk',
      message: 'Provide light evening irrigation and smoke-shielding around sensitive Rabi seedlings if night temperatures dip below 5°C.'
    });
  }

  if (windyDay) {
    advisories.push({
      id: 'wind-caution',
      severity: 'medium',
      category: 'Crop Safety',
      title: `High Winds (${windyDay.wind_speed} km/h)`,
      message: 'Postpone drone or boom spraying on windy hours to avoid chemical drift.'
    });
  }

  if (latestSoil) {
    const moisture = Number(latestSoil.moisture);
    const ph = Number(latestSoil.ph);
    if (!Number.isNaN(moisture) && moisture < 30) {
      advisories.push({
        id: 'low-moisture',
        severity: 'high',
        category: 'Irrigation Action',
        title: `Low Soil Moisture (${moisture}%)`,
        message: `Soil moisture is below optimal threshold${crop ? ` for ${crop}` : ''}. Trigger drip or sprinkler irrigation for 30–45 minutes.`
      });
    }
    if (!Number.isNaN(ph) && (ph < 5.8 || ph > 7.8)) {
      advisories.push({
        id: 'ph-imbalance',
        severity: 'medium',
        category: 'Soil Health',
        title: `Soil pH Attention (${ph})`,
        message: ph < 5.8
          ? 'Soil is acidic. Consider agricultural lime amendment before the next sowing cycle.'
          : 'Soil is alkaline. Incorporate gypsum and organic compost to improve nutrient availability.'
      });
    }
  }

  if (today && crop) {
    advisories.push({
      id: 'crop-tip',
      severity: 'low',
      category: `${crop} Advisory`,
      title: `${crop} Care Snapshot`,
      message: `Current ${today.location || 'local'} temp is ${today.temperature}°C (${today.condition_text}). Inspect lower leaves weekly for early pest or rust signs.`
    });
  }

  return advisories;
}

function buildChatbotReply(userMessage, context = {}) {
  const q = (userMessage || '').toLowerCase();
  const crop = context.crop || 'your crop';
  const location = context.location || 'your area';
  const soil = context.latestSoil;
  const weather = context.weather;

  if (q.includes('water') || q.includes('irrigat') || q.includes('moisture')) {
    if (soil) {
      return `For ${crop} in ${location}, your latest soil moisture is ${soil.moisture}% (pH ${soil.ph}). ${
        Number(soil.moisture) < 35
          ? 'Moisture is getting low — schedule irrigation in the early morning or evening.'
          : 'Soil moisture is healthy right now; monitor again in 24 hours.'
      }`;
    }
    return `Schedule irrigation for ${crop} during early morning (6–8 AM) or evening to cut evaporation by up to 30%. Check the Smart Irrigation page to automate your plot schedule.`;
  }

  if (q.includes('weather') || q.includes('rain') || q.includes('spray') || q.includes('temp')) {
    if (weather) {
      return `In ${weather.location || location}, forecast shows ${weather.temperature}°C (${weather.condition_text}) with ${weather.precip_prob ?? 0}% rain chance and ${weather.wind_speed ?? 10} km/h wind. ${
        Number(weather.precip_prob || 0) > 50
          ? 'Avoid spraying pesticides today due to rain probability.'
          : 'Conditions look favorable for normal field work.'
      }`;
    }
    return `Always check the 7-day rain probability on the Weather page before spraying fertilizers or pesticides in ${location}.`;
  }

  if (q.includes('soil') || q.includes('ph') || q.includes('fertilizer') || q.includes('npk')) {
    if (soil) {
      return `Latest reading (${soil.location || location}): Moisture ${soil.moisture}%, pH ${soil.ph}, Temp ${soil.temperature}°C. Balanced organic compost + split nitrogen doses will boost ${crop} nutrient uptake.`;
    }
    return `Ideal soil pH for most crops like ${crop} is 6.2–7.2. You can log NPK & pH readings on the Soil Management page for tailored recommendations.`;
  }

  if (q.includes('seed') || q.includes('buy') || q.includes('sell') || q.includes('variety')) {
    return `Browse certified high-yield & organic seeds for ${crop} in the Seeds Marketplace (/marketplace). You can compare germination rates, filter by season, or list your own surplus seeds for sale.`;
  }

  if (q.includes('gov') || q.includes('token') || q.includes('msp') || q.includes('scheme') || q.includes('register')) {
    return `You can register your planted crop for MSP Procurement or PMFBY insurance and book a mandi queue token directly from the Gov Portal (/gov-portal). Keep your Khasra/Survey number handy.`;
  }

  if (q.includes('disease') || q.includes('pest') || q.includes('leaf') || q.includes('spot') || q.includes('rust')) {
    return `Inspect leaf undersides for yellow spots, wilting, or bollworm holes. Open Crop Diseases (/crop-diseases) to match symptoms with recommended treatments and prevention steps for ${crop}.`;
  }

  if (q.includes('price') || q.includes('mandi') || q.includes('market') || q.includes('sell')) {
    return `Check live APMC rates on Mandi Prices (/mandi) and historical seasonal trends on Market History (/market-history) before booking your procurement slot.`;
  }

  const parts = [`AgroBot Summary for ${crop} (${location}):`];
  if (weather) parts.push(`Weather: ${weather.temperature}°C, ${weather.condition_text}.`);
  if (soil) parts.push(`Soil: ${soil.moisture}% moisture, pH ${soil.ph}.`);
  parts.push('Ask me about irrigation, soil NPK/pH, weather spraying windows, seed varieties, crop diseases, mandi prices, or government token booking.');
  return parts.join(' ');
}

module.exports = { generateWeatherAdvisories, buildChatbotReply };
