# WeatherNow — City Weather Dashboard


Week 3 at SkillMe
Live weather for any city, built with JavaScript and Open-Meteo API.

Live Demo: https://kabfolab.github.io/weathernow/



## Features

- Search any city in the world
- Integrated free Open-Meteo API, no API key needed
- Chained 2 API calls with async and await:
    1. `getCoordinates(city)` calls the Geocoding API and returns latitude and longitude
    2. `getWeather(lat, lon)` calls the Forecast API and returns current and daily weather
- Mapped Open-Meteo `weather_code` numbers to my app: `0` means sunny, `61 to 65` means rain, `95 and above` means storm
- State starts with only the city, like `{ city: "Jos" }`, and the API fills in the rest
- Used `fetch` with `async/await` and checked `response.ok` for all API calls
- Converted the API response to `sampleWeather` shape so Week 2 render functions keep working
- Used `getWeatherEmoji` with Open-Meteo `weather_code`: `0` is clear, `61 to 65` is rain
- Showed real current temperature, weather condition, wind, humidity, pressure, and feels-like temperature
- Showed a 7-day forecast with high and low temperature and condition
- Added a Celsius and Fahrenheit toggle that still works with live data
- Handled all states:
    - `Loading...` while fetching
    - `City not found` for fake cities
    - `Network error` with `try/catch` when Wi-Fi or mobile data is off
- Disabled the Search button while loading to prevent multiple requests
- Background changes based on weather condition, for example sunny, rainy, cloudy, and stormy
- Added quick search example cities: Jos, Kano, Lagos, Abuja, Enugu, Port Harcourt, London, New York, Dubai, Tokyo
- Added a Use My Location button with `navigator.geolocation` plus real city name, for example Gombe



## How to test

1. Open the live demo: https://kabfolab.github.io/weathernow/
2. Search `London` or any city, it should show real live temperature and 7 days forecast
3. Search `abcxyz123`, it should show `City not found`
4. Turn off Wi-Fi, search `Abuja`, it should show `Network error`
5. Click `°F`, all temperatures should change



## Tech

- HTML
- CSS
- JavaScript
- Open-Meteo Geocoding and Forecast API
- Deployed on GitHub Pages
