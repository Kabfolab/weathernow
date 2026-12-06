// ---------- DATA: Change a value here -> page changes after refresh ----------

// Helper: gives you "2026-12-06" for today, "2026-12-07" for tomorrow, etc.
function dateForOffset(daysFromToday) {
  const d = new Date();
  d.setDate(d.getDate() + daysFromToday);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

// Only the weather values - dates are auto now
const dailyTemplate = [
  { highC: 31, lowC: 25, condition: "sunny" },
  { highC: 30, lowC: 25, condition: "cloudy" },
  { highC: 29, lowC: 24, condition: "rain" },
  { highC: 30, lowC: 25, condition: "sunny" },
  { highC: 28, lowC: 24, condition: "rain" },
  { highC: 31, lowC: 26, condition: "sunny" },
  { highC: 30, lowC: 25, condition: "cloudy" },
];

const sampleWeather = {
  city: "Lagos",
  country: "Nigeria",
  current: {
    tempC: 29,
    feelsLikeC: 31,
    condition: "sunny", // sunny | cloudy | rain | clear
    humidity: 72,
    windKmh: 14,
    pressure: 1012,
    uv: "High",
    updated: "Updated just now"
  },
  // Auto dates: index 0 = today, 1 = tomorrow, etc.
  daily: dailyTemplate.map((day, i) => ({
    date: dateForOffset(i),
    ...day
  }))
};

// ---------- STATE ----------
let unit = "C"; // C | F

// ---------- HELPERS ----------
function toFahrenheit(c) { return Math.round(c * 9 / 5 + 32); }
function formatTemp(c) {
  return unit === "C" ? `${Math.round(c)}°C` : `${toFahrenheit(c)}°F`;
}
function getWeatherEmoji(condition) {
  const map = { sunny: "☀️", clear: "🌤️", cloudy: "☁️", rain: "🌧️", storm: "⛈️", snow: "❄️" };
  return map[condition?.toLowerCase()] || "🌤️";
}
function dayName(dateString) {
  // T12:00:00 stops it from shifting to yesterday in Nigeria time
  return new Date(dateString + "T12:00:00").toLocaleDateString("en-NG", { weekday: "short" });
}
function fullDate(dateString) {
  return new Date(dateString + "T12:00:00").toLocaleDateString("en-NG", { day: "numeric", month: "short" });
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
      <div class="condition">${c.condition}</div>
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

// ---------- RENDER: FORECAST ----------
function renderForecast(days) {
  document.getElementById("forecastGrid").innerHTML = days.map((d, i) => `
    <article class="day-card ${i === 0 ? "today" : ""}">
      <div class="day">${i === 0 ? "Today" : dayName(d.date)}</div>
      <div class="date">${fullDate(d.date)}</div>
      <div class="emoji">${getWeatherEmoji(d.condition)}</div>
      <div class="temp">${formatTemp(d.highC)}</div>
      <div class="low">${formatTemp(d.lowC)}</div>
      <div class="cond">${d.condition}</div>
    </article>
  `).join("");
}

// ---------- RENDER ALL ----------
function renderAll() {
  renderCurrent(sampleWeather);
  renderForecast(sampleWeather.daily);
  document.getElementById("forecastMeta").textContent = sampleWeather.current.updated;
}

// ---------- UNIT TOGGLE ----------
function setUnit(newUnit) {
  unit = newUnit;
  document.getElementById("btnC").classList.toggle("active", unit === "C");
  document.getElementById("btnF").classList.toggle("active", unit === "F");
  renderAll(); // re-render converts EVERY temp, no drift because we store C only
}
document.getElementById("btnC").addEventListener("click", () => setUnit("C"));
document.getElementById("btnF").addEventListener("click", () => setUnit("F"));

// ---------- SEARCH ----------
document.getElementById("searchForm").addEventListener("submit", (e) => {
  e.preventDefault(); // no reload
  const input = document.getElementById("cityInput");
  const msg = document.getElementById("searchMsg");
  const city = input.value.trim();

  if (!city) {
    msg.textContent = "⚠️ Please enter a city name before searching.";
    msg.classList.remove("ok");
    input.focus();
    return;
  }

  // Week 2: show typed city for now (real API comes in Week 3)
  sampleWeather.city = city.charAt(0).toUpperCase() + city.slice(1);
  sampleWeather.country = "—";
  sampleWeather.current.updated = "Showing demo data";
  msg.textContent = `✅ Showing weather for ${sampleWeather.city} (demo data)`;
  msg.classList.add("ok");
  input.value = "";
  renderAll();
});

// ---------- INIT ----------
renderAll();
