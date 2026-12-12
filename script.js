// ---------- STATE ----------
// Only the city — everything else comes from Open-Meteo
let unit = "C";
let sampleWeather = {
  city: "Jos",
  country: "",
  current: null,
  daily: []
};

// ---------- HELPERS ----------
function toFahrenheit(c) { return Math.round(c * 9 / 5 + 32); }
function formatTemp(c) { return unit === "C" ? `${Math.round(c)}°C` : `${toFahrenheit(c)}°F`; }
function dayName(d) { return new Date(d + "T12:00:00").toLocaleDateString("en-NG", { weekday: "short" }); }
function fullDate(d) { return new Date(d + "T12:00:00").toLocaleDateString("en-NG", { day: "numeric", month: "short" }); }
function displayCondition(condition) {
  if (condition === "clear-night") return "Clear Night";
  if (condition === "sunny") return "Sunny";
  if (condition === "cloudy") return "Cloudy";
  if (condition === "rain") return "Rain";
  if (condition === "storm") return "Storm";
  if (condition === "snow") return "Snow";
  return condition;
}

// ---------- WEEK 3: weather_code -> your condition names ----------
function codeToCondition(code, isDay) {
  if (code === 0 || code === 1) {
    if (isDay === 0) return "clear-night";
    return "sunny";
  }
  if (code === 2 || code === 3) return "cloudy";
  if (code === 45 || code === 48) return "cloudy";
  if (code >= 51 && code <= 67) return "rain";
  if (code >= 80 && code <= 82) return "rain";
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) return "snow";
  if (code >= 95) return "storm";
  return "cloudy";
}
function getWeatherEmoji(condition) {
  const map = { sunny: "☀️", clear: "🌤️", "clear-night": "🌙", cloudy: "☁️", rain: "🌧️", storm: "⛈️", snow: "❄️" };
  return map[condition] || "🌤️";
}

// ---------- WEEK 3: API ----------
async function getCoordinates(city) {
  const res = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1`);
  if (!res.ok) throw new Error("network");
  const data = await res.json();
  if (!data.results || data.results.length === 0) return null;
  return data.results[0];
}

async function getWeather(lat, lon) {
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,weather_code,is_day,wind_speed_10m,relative_humidity_2m,apparent_temperature,pressure_msl&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=7`;
  const res = await fetch(url);
  if (!res.ok) throw new Error("network");
  return await res.json();
}

// Reverse geocoding: lat/lon -> real city name like "Gombe"
async function getPlaceNameFromCoords(lat, lon) {
  try {
    const res = await fetch(`https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lon}&localityLanguage=en`);
    if (!res.ok) return { name: "Your Location", country: "" };
    const data = await res.json();
    return {
      name: data.city || data.locality || data.principalSubdivision || "Your Location",
      country: data.countryName || ""
    };
  } catch (e) {
    return { name: "Your Location", country: "" };
  }
}

// Convert API data -> same shape as your Week 2 sampleWeather
function mapApiToSample(place, api) {
  const cur = api.current;
  const daily = api.daily;
  const cond = codeToCondition(cur.weather_code, cur.is_day);
  return {
    city: place.name,
    country: place.country || "",
    current: {
      tempC: Math.round(cur.temperature_2m),
      feelsLikeC: Math.round(cur.apparent_temperature),
      condition: cond,
      isDay: cur.is_day,
      humidity: cur.relative_humidity_2m,
      windKmh: Math.round(cur.wind_speed_10m),
      pressure: Math.round(cur.pressure_msl || 1012),
      uv: cond === "sunny" ? "High" : "Low",
      updated: "Live • Open-Meteo"
    },
    daily: daily.time.map((date, i) => ({
      date: date,
      highC: Math.round(daily.temperature_2m_max[i]),
      lowC: Math.round(daily.temperature_2m_min[i]),
      condition: codeToCondition(daily.weather_code[i], 1)
    }))
  };
}

// ---------- RENDER: CURRENT ----------
function renderCurrent(data) {
  const c = data.current;
  document.body.dataset.condition = c.condition;
  document.getElementById("currentCard").innerHTML = `
    <div class="current-left">
      <p>📍 ${data.city}, ${data.country}</p>
      <h1>${data.city}</h1>
      <p>${fullDate(data.daily[0].date)} • ${c.updated}</p>
      <div class="big-temp">${unit === "C" ? Math.round(c.tempC) : toFahrenheit(c.tempC)}<span>°${unit}</span></div>
      <p class="feels">Feels like ${formatTemp(c.feelsLikeC)}</p>
    </div>
    <div class="current-right">
      <div class="current-emoji">${getWeatherEmoji(c.condition)}</div>
      <div class="condition">${displayCondition(c.condition)}</div>
      <div class="feels">H: ${formatTemp(data.daily[0].highC)} • L: ${formatTemp(data.daily[0].lowC)}</div>
    </div>
  `;
  document.getElementById("statsRow").innerHTML = `
    <div class="stat"><small>💧 Humidity</small><strong>${c.humidity}%</strong></div>
    <div class="stat"><small>💨 Wind</small><strong>${c.windKmh} km/h</strong></div>
    <div class="stat"><small>🌡️ Pressure</small><strong>${c.pressure} hPa</strong></div>
    <div class="stat"><small>☀️ UV Index</small><strong>${c.uv}</strong></div>
  `;
}
function renderForecast(days) {
  document.getElementById("forecastGrid").innerHTML = days.map((d, i) => `
    <article class="day-card ${i === 0 ? "today" : ""}">
      <div class="day">${i === 0 ? "Today" : dayName(d.date)}</div>
      <div class="date">${fullDate(d.date)}</div>
      <div class="emoji">${getWeatherEmoji(d.condition)}</div>
      <div class="temp">${formatTemp(d.highC)}</div>
      <div class="low">${formatTemp(d.lowC)}</div>
      <div class="cond">${displayCondition(d.condition)}</div>
    </article>
  `).join("");
}
function renderAll() {
  if (!sampleWeather.current) {
    document.getElementById("currentCard").innerHTML = `<p style="padding:20px;font-weight:700">⏳ Loading live weather for ${sampleWeather.city}...</p>`;
    document.getElementById("forecastGrid").innerHTML = "";
    document.getElementById("statsRow").innerHTML = "";
    return;
  }
  renderCurrent(sampleWeather);
  renderForecast(sampleWeather.daily);
  document.getElementById("forecastMeta").textContent = sampleWeather.current.updated;
}

// ---------- UNIT TOGGLE ----------
function setUnit(newUnit) {
  unit = newUnit;
  document.getElementById("btnC").classList.toggle("active", unit === "C");
  document.getElementById("btnF").classList.toggle("active", unit === "F");
  renderAll();
}
document.getElementById("btnC").addEventListener("click", () => setUnit("C"));
document.getElementById("btnF").addEventListener("click", () => setUnit("F"));

// ---------- SEARCH - WEEK 3 REAL API ----------
const searchForm = document.getElementById("searchForm");
const searchBtn = searchForm.querySelector(".search-btn");

async function searchCity(city) {
  const msg = document.getElementById("searchMsg");
  msg.textContent = "⏳ Loading...";
  msg.classList.add("ok");
  searchBtn.disabled = true;
  searchBtn.textContent = "Loading...";
  try {
    const place = await getCoordinates(city);
    if (!place) {
      msg.textContent = "❌ City not found — try another city.";
      msg.classList.remove("ok");
      return;
    }
    const apiData = await getWeather(place.latitude, place.longitude);
    sampleWeather = mapApiToSample(place, apiData);
    msg.textContent = `✅ Showing live weather for ${place.name}`;
    msg.classList.add("ok");
    renderAll();
  } catch (e) {
    msg.textContent = "⚠️ Network error. Check your connection and try again.";
    msg.classList.remove("ok");
  } finally {
    searchBtn.disabled = false;
    searchBtn.textContent = "Search →";
  }
}

searchForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const input = document.getElementById("cityInput");
  const city = input.value.trim();
  if (!city) {
    document.getElementById("searchMsg").textContent = "⚠️ Please enter a city name before searching.";
    return;
  }
  input.value = "";
  searchCity(city);
});

// ---------- USE MY LOCATION - STRETCH GOAL ----------
const locationBtn = document.getElementById('locationBtn');

async function getWeatherByLocation(){
  const msg = document.getElementById("searchMsg");

  if(!navigator.geolocation){
    msg.textContent = "⚠️ Geolocation is not supported by your browser.";
    msg.classList.remove("ok");
    return;
  }

  locationBtn.disabled = true;
  locationBtn.textContent = '📍 Locating...';
  msg.textContent = "⏳ Getting your location...";
  msg.classList.add("ok");

  navigator.geolocation.getCurrentPosition(async (pos) => {
    try{
      const lat = pos.coords.latitude;
      const lon = pos.coords.longitude;
      const [apiData, place] = await Promise.all([
        getWeather(lat, lon),
        getPlaceNameFromCoords(lat, lon)
      ]);
      sampleWeather = mapApiToSample(place, apiData);
      msg.textContent = `✅ Showing live weather for ${place.name}`;
      msg.classList.add("ok");
      renderAll();
    }catch(err){
      msg.textContent = "⚠️ Network error. Check your connection and try again.";
      msg.classList.remove("ok");
    }finally{
      locationBtn.disabled = false;
      locationBtn.textContent = '📍 Use my location';
    }
  }, (err) => {
    locationBtn.disabled = false;
    locationBtn.textContent = '📍 Use my location';
    if(err.code === 1){
      msg.textContent = "⚠️ Location permission denied. Please allow location to use this feature.";
    } else {
      msg.textContent = "⚠️ Could not get your location. Try searching a city instead.";
    }
    msg.classList.remove("ok");
  });
}

if(locationBtn){
  locationBtn.addEventListener('click', getWeatherByLocation);
}

// ---------- QUICK CITIES ----------
document.querySelectorAll(".quick-cities button").forEach(btn => {
  btn.addEventListener("click", () => searchCity(btn.dataset.city));
});

// ---------- INIT ----------
// Show loading first, then load Jos from real API
renderAll();
searchCity("Jos");
