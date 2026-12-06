# WeatherNow — Week 2

Dynamic weather dashboard built with vanilla HTML, CSS & JS.

Week 2 features:
- Data in `sampleWeather` object (current + 7-day forecast)
- `renderCurrent()` + `renderForecast()` render all cards via template literals
- `getWeatherEmoji()` + `toFahrenheit()` helpers
- °C / °F toggle re-renders every temperature (stores °C only, no drift)
- Search form: prevents reload, rejects empty input, shows typed city
- Stretch: background changes by condition (sunny / cloudy / rain)

Run:Open `index.html` or Live Server
Test: Change a temp in `script.js` → refresh → page changes
