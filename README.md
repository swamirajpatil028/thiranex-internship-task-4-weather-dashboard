# Atmosphere — Real-Time Weather Dashboard

A modern, responsive **Real-Time Weather Dashboard** built with **HTML5**, **CSS3**, and **Vanilla JavaScript (ES6+)** for Web Development Internship Task 4 (**Asynchronous JavaScript & RESTful APIs**).

## Project Overview

Atmosphere fetches live meteorological data from public REST APIs using the modern Fetch API and `async/await`. Users can search for any city worldwide, inspect real-time weather conditions, view a 24-hour hourly forecast, and explore a 7-day temperature outlook inside a responsive glassmorphism interface.

## Features

- **City Search & Quick Shortcuts**: Search any city globally or switch instantly between preset cities.
- **Real-Time Weather Metrics**:
  - Current temperature (°C) and feels-like temperature
  - Weather condition description with dynamic SVG icons
  - Today's high and low temperatures
  - Relative humidity percentage
  - Wind speed (km/h) and compass direction
  - Sea-level atmospheric pressure (hPa)
  - Atmospheric visibility (km)
  - Daily peak UV index
  - Sunrise and sunset times
  - Current date and local time of the selected city
- **24-Hour Hourly Forecast**: Scrollable hourly breakdown with weather icons, precipitation probability, and temperatures.
- **7-Day Forecast**: Daily outlook with visual min/max temperature range bars and precipitation probability.
- **Dynamic Weather Themes**: Background gradients adapt automatically to current weather conditions and day/night cycles.
- **Robust Asynchronous Handling**:
  - `AbortController` + request sequence tracking prevents stale responses from overwriting newer searches
  - Loading indicator during active requests
  - Refresh button for the currently selected city
  - Clear validation and error messages for empty inputs, unknown cities, and network/API failures

## Technologies Used

- **HTML5** — Semantic structure and accessible landmarks
- **CSS3** — Glassmorphism cards, CSS Grid & Flexbox, custom properties, responsive breakpoints
- **JavaScript (ES6+)** — Fetch API, `async/await`, `try/catch`, `AbortController`, `Intl.DateTimeFormat`, dynamic DOM manipulation

## API Information

This project uses free, open-access REST APIs from **Open-Meteo** (no API key required):

1. **Open-Meteo Geocoding API**
   - Endpoint: `https://geocoding-api.open-meteo.com/v1/search`
   - Purpose: Converts city names into geographic coordinates (`latitude`, `longitude`) and location metadata.
2. **Open-Meteo Weather Forecast API**
   - Endpoint: `https://api.open-meteo.com/v1/forecast`
   - Purpose: Fetches current conditions, hourly forecasts, and 7-day daily forecasts for the resolved coordinates with `timezone=auto`.

## Project Folder Structure

```text
task 4/
├── index.html
├── css/
│   └── style.css
├── js/
│   └── script.js
└── README.md
```

## Running Locally

1. Clone or download the project folder.
2. Open the folder in VS Code or any static file server.
3. Serve the project locally (for example, using the VS Code **Live Server** extension or Python's built-in HTTP server):
   ```bash
   python -m http.server 8080
   ```
4. Open `http://localhost:8080` in your browser.
