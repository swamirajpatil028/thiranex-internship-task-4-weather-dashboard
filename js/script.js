const GEOCODING_API_URL = "https://geocoding-api.open-meteo.com/v1/search";
const WEATHER_API_URL = "https://api.open-meteo.com/v1/forecast";
const DEFAULT_CITY = "London";

const searchForm = document.getElementById("search-form");
const cityInput = document.getElementById("city-input");
const searchBtn = document.getElementById("search-btn");
const refreshBtn = document.getElementById("refresh-btn");
const quickCityButtons = document.querySelectorAll(".city-chip");
const statusBanner = document.getElementById("status-banner");
const statusMessage = document.getElementById("status-message");
const loadingIndicator = document.getElementById("loading-indicator");
const dashboardContent = document.getElementById("dashboard-content");

const cityNameEl = document.getElementById("city-name");
const locationMetaEl = document.getElementById("location-meta");
const localDatetimeEl = document.getElementById("local-datetime");
const currentIconEl = document.getElementById("current-icon");
const currentTempEl = document.getElementById("current-temp");
const weatherConditionEl = document.getElementById("weather-condition");
const feelsLikeEl = document.getElementById("feels-like");
const tempMaxEl = document.getElementById("temp-max");
const tempMinEl = document.getElementById("temp-min");

const metricHumidityEl = document.getElementById("metric-humidity");
const metricHumidityDescEl = document.getElementById("metric-humidity-desc");
const metricWindSpeedEl = document.getElementById("metric-wind-speed");
const metricWindDirEl = document.getElementById("metric-wind-dir");
const metricPressureEl = document.getElementById("metric-pressure");
const metricVisibilityEl = document.getElementById("metric-visibility");
const metricUvEl = document.getElementById("metric-uv");
const metricUvDescEl = document.getElementById("metric-uv-desc");
const metricSunriseEl = document.getElementById("metric-sunrise");
const metricSunsetEl = document.getElementById("metric-sunset");

const hourlyListEl = document.getElementById("hourly-list");
const dailyListEl = document.getElementById("daily-list");

let activeController = null;
let latestRequestId = 0;
let currentLocation = null;

const WEATHER_CODE_MAP = {
  0: { label: "Clear Sky", dayIcon: "sun", nightIcon: "moon", theme: "clear" },
  1: { label: "Mainly Clear", dayIcon: "partly-cloudy-day", nightIcon: "partly-cloudy-night", theme: "clear" },
  2: { label: "Partly Cloudy", dayIcon: "partly-cloudy-day", nightIcon: "partly-cloudy-night", theme: "cloudy" },
  3: { label: "Overcast", dayIcon: "cloud", nightIcon: "cloud", theme: "cloudy" },
  45: { label: "Fog", dayIcon: "fog", nightIcon: "fog", theme: "fog" },
  48: { label: "Depositing Rime Fog", dayIcon: "fog", nightIcon: "fog", theme: "fog" },
  51: { label: "Light Drizzle", dayIcon: "rain", nightIcon: "rain", theme: "rain" },
  53: { label: "Moderate Drizzle", dayIcon: "rain", nightIcon: "rain", theme: "rain" },
  55: { label: "Dense Drizzle", dayIcon: "rain", nightIcon: "rain", theme: "rain" },
  56: { label: "Freezing Drizzle", dayIcon: "rain", nightIcon: "rain", theme: "rain" },
  57: { label: "Dense Freezing Drizzle", dayIcon: "rain", nightIcon: "rain", theme: "rain" },
  61: { label: "Slight Rain", dayIcon: "rain", nightIcon: "rain", theme: "rain" },
  63: { label: "Moderate Rain", dayIcon: "rain", nightIcon: "rain", theme: "rain" },
  65: { label: "Heavy Rain", dayIcon: "rain", nightIcon: "rain", theme: "rain" },
  66: { label: "Freezing Rain", dayIcon: "rain", nightIcon: "rain", theme: "rain" },
  67: { label: "Heavy Freezing Rain", dayIcon: "rain", nightIcon: "rain", theme: "rain" },
  71: { label: "Slight Snowfall", dayIcon: "snow", nightIcon: "snow", theme: "snow" },
  73: { label: "Moderate Snowfall", dayIcon: "snow", nightIcon: "snow", theme: "snow" },
  75: { label: "Heavy Snowfall", dayIcon: "snow", nightIcon: "snow", theme: "snow" },
  77: { label: "Snow Grains", dayIcon: "snow", nightIcon: "snow", theme: "snow" },
  80: { label: "Slight Rain Showers", dayIcon: "rain", nightIcon: "rain", theme: "rain" },
  81: { label: "Moderate Rain Showers", dayIcon: "rain", nightIcon: "rain", theme: "rain" },
  82: { label: "Violent Rain Showers", dayIcon: "rain", nightIcon: "rain", theme: "rain" },
  85: { label: "Slight Snow Showers", dayIcon: "snow", nightIcon: "snow", theme: "snow" },
  86: { label: "Heavy Snow Showers", dayIcon: "snow", nightIcon: "snow", theme: "snow" },
  95: { label: "Thunderstorm", dayIcon: "thunder", nightIcon: "thunder", theme: "thunder" },
  96: { label: "Thunderstorm with Hail", dayIcon: "thunder", nightIcon: "thunder", theme: "thunder" },
  99: { label: "Severe Thunderstorm", dayIcon: "thunder", nightIcon: "thunder", theme: "thunder" }
};

function getWeatherInfo(code, isDay = 1) {
  const entry = WEATHER_CODE_MAP[code] || {
    label: "Unknown Conditions",
    dayIcon: "cloud",
    nightIcon: "cloud",
    theme: "cloudy"
  };

  return {
    label: entry.label,
    icon: isDay ? entry.dayIcon : entry.nightIcon,
    theme: entry.theme
  };
}

function getWeatherIconSvg(iconName) {
  const icons = {
    sun: `<svg viewBox="0 0 64 64" fill="none">
      <circle cx="32" cy="32" r="13" fill="#FDE047"/>
      <g stroke="#FDE047" stroke-width="3.5" stroke-linecap="round">
        <line x1="32" y1="7" x2="32" y2="13"/>
        <line x1="32" y1="51" x2="32" y2="57"/>
        <line x1="7" y1="32" x2="13" y2="32"/>
        <line x1="51" y1="32" x2="57" y2="32"/>
        <line x1="14.3" y1="14.3" x2="18.6" y2="18.6"/>
        <line x1="45.4" y1="45.4" x2="49.7" y2="49.7"/>
        <line x1="49.7" y1="14.3" x2="45.4" y2="18.6"/>
        <line x1="18.6" y1="45.4" x2="14.3" y2="49.7"/>
      </g>
    </svg>`,
    moon: `<svg viewBox="0 0 64 64" fill="none">
      <path d="M41.5 41.2A17 17 0 0 1 22.8 14a17 17 0 1 0 24.7 22.5 16.9 16.9 0 0 1-6 4.7Z" fill="#E0E7FF"/>
      <circle cx="46" cy="18" r="2" fill="#FDE047"/>
      <circle cx="51" cy="27" r="1.5" fill="#E0E7FF"/>
    </svg>`,
    "partly-cloudy-day": `<svg viewBox="0 0 64 64" fill="none">
      <circle cx="25" cy="24" r="10" fill="#FDE047"/>
      <g stroke="#FDE047" stroke-width="3" stroke-linecap="round">
        <line x1="25" y1="8" x2="25" y2="11"/>
        <line x1="10" y1="24" x2="13" y2="24"/>
        <line x1="14.5" y1="13.5" x2="16.8" y2="15.8"/>
        <line x1="35.5" y1="13.5" x2="33.2" y2="15.8"/>
      </g>
      <path d="M22 48h24a10 10 0 0 0 1.4-19.9A13 13 0 0 0 22.4 25a11.5 11.5 0 0 0-.4 23Z" fill="#F8FAFC"/>
    </svg>`,
    "partly-cloudy-night": `<svg viewBox="0 0 64 64" fill="none">
      <path d="M29 29a11 11 0 0 1-11.5-15.5A11 11 0 1 0 33.5 29 11 11 0 0 1 29 29Z" fill="#CBD5E1"/>
      <path d="M22 49h24a10 10 0 0 0 1.4-19.9A13 13 0 0 0 22.4 26a11.5 11.5 0 0 0-.4 23Z" fill="#F1F5F9"/>
    </svg>`,
    cloud: `<svg viewBox="0 0 64 64" fill="none">
      <path d="M19 47h27a11 11 0 0 0 1.6-21.9A14.5 14.5 0 0 0 19.5 22 12.5 12.5 0 0 0 19 47Z" fill="#F1F5F9"/>
    </svg>`,
    fog: `<svg viewBox="0 0 64 64" fill="none">
      <path d="M18 35h28a9 9 0 0 0 1.2-17.9A12 12 0 0 0 23.6 15a10 10 0 0 0-5.6 20Z" fill="#E2E8F0"/>
      <g stroke="#CBD5E1" stroke-width="3.5" stroke-linecap="round">
        <line x1="14" y1="43" x2="50" y2="43"/>
        <line x1="18" y1="51" x2="46" y2="51"/>
      </g>
    </svg>`,
    rain: `<svg viewBox="0 0 64 64" fill="none">
      <path d="M18 38h28a10 10 0 0 0 1.4-19.9A13 13 0 0 0 22.4 15a11.5 11.5 0 0 0-4.4 23Z" fill="#E2E8F0"/>
      <g stroke="#60A5FA" stroke-width="3.5" stroke-linecap="round">
        <line x1="22" y1="44" x2="19" y2="53"/>
        <line x1="33" y1="44" x2="30" y2="55"/>
        <line x1="44" y1="44" x2="41" y2="53"/>
      </g>
    </svg>`,
    snow: `<svg viewBox="0 0 64 64" fill="none">
      <path d="M18 38h28a10 10 0 0 0 1.4-19.9A13 13 0 0 0 22.4 15a11.5 11.5 0 0 0-4.4 23Z" fill="#F8FAFC"/>
      <g fill="#E0F2FE">
        <circle cx="22" cy="48" r="2.8"/>
        <circle cx="32" cy="52" r="2.8"/>
        <circle cx="42" cy="48" r="2.8"/>
      </g>
    </svg>`,
    thunder: `<svg viewBox="0 0 64 64" fill="none">
      <path d="M18 37h28a10 10 0 0 0 1.4-19.9A13 13 0 0 0 22.4 14a11.5 11.5 0 0 0-4.4 23Z" fill="#CBD5E1"/>
      <path d="M35 37 25 50h8l-3 10 12-14h-8l1-9Z" fill="#FDE047"/>
    </svg>`
  };

  return icons[iconName] || icons.cloud;
}

function getWindDirectionLabel(degrees) {
  if (typeof degrees !== "number" || Number.isNaN(degrees)) {
    return "--";
  }
  const directions = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];
  const index = Math.round(degrees / 45) % 8;
  return `${directions[index]} (${Math.round(degrees)}°)`;
}

function getUvDescription(uvValue) {
  if (typeof uvValue !== "number" || Number.isNaN(uvValue)) {
    return "Unavailable";
  }
  if (uvValue < 3) return "Low";
  if (uvValue < 6) return "Moderate";
  if (uvValue < 8) return "High";
  if (uvValue < 11) return "Very High";
  return "Extreme";
}

function getHumidityDescription(humidity) {
  if (typeof humidity !== "number" || Number.isNaN(humidity)) {
    return "Relative humidity";
  }
  if (humidity < 30) return "Dry air";
  if (humidity <= 65) return "Comfortable";
  return "Humid air";
}

function formatLocationDateTime(timezone) {
  try {
    return new Intl.DateTimeFormat("en-US", {
      timeZone: timezone,
      weekday: "long",
      month: "short",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
      hour12: true
    }).format(new Date());
  } catch {
    return new Date().toLocaleString();
  }
}

function formatTimeOnly(isoString) {
  if (!isoString || !isoString.includes("T")) {
    return "--";
  }
  const [, timePart] = isoString.split("T");
  const [hourStr, minuteStr] = timePart.split(":");
  const hour = Number(hourStr);
  const period = hour >= 12 ? "PM" : "AM";
  const displayHour = hour % 12 || 12;
  return `${displayHour}:${minuteStr} ${period}`;
}

function formatHourLabel(isoString) {
  if (!isoString || !isoString.includes("T")) {
    return "--";
  }
  const [, timePart] = isoString.split("T");
  const hour = Number(timePart.split(":")[0]);
  const period = hour >= 12 ? "PM" : "AM";
  const displayHour = hour % 12 || 12;
  return `${displayHour} ${period}`;
}

function formatDayName(dateString, index) {
  if (index === 0) {
    return "Today";
  }
  const [year, month, day] = dateString.split("-").map(Number);
  const dateObj = new Date(Date.UTC(year, month - 1, day));
  return new Intl.DateTimeFormat("en-US", {
    weekday: "short",
    timeZone: "UTC"
  }).format(dateObj);
}

async function fetchCityCoordinates(cityName, signal) {
  const params = new URLSearchParams({
    name: cityName,
    count: "1",
    language: "en",
    format: "json"
  });

  const response = await fetch(`${GEOCODING_API_URL}?${params.toString()}`, { signal });
  if (!response.ok) {
    throw new Error(`Geocoding service error (HTTP ${response.status}).`);
  }

  const data = await response.json();
  if (!data.results || data.results.length === 0) {
    throw new Error(`City "${cityName}" was not found. Please check the spelling and try again.`);
  }

  const place = data.results[0];
  return {
    name: place.name,
    country: place.country || "",
    admin1: place.admin1 || "",
    latitude: place.latitude,
    longitude: place.longitude
  };
}

async function fetchWeatherData(latitude, longitude, signal) {
  const params = new URLSearchParams({
    latitude: String(latitude),
    longitude: String(longitude),
    current: [
      "temperature_2m",
      "relative_humidity_2m",
      "apparent_temperature",
      "is_day",
      "weather_code",
      "pressure_msl",
      "wind_speed_10m",
      "wind_direction_10m",
      "visibility"
    ].join(","),
    hourly: [
      "temperature_2m",
      "weather_code",
      "is_day",
      "precipitation_probability"
    ].join(","),
    daily: [
      "weather_code",
      "temperature_2m_max",
      "temperature_2m_min",
      "sunrise",
      "sunset",
      "uv_index_max",
      "precipitation_probability_max"
    ].join(","),
    timezone: "auto",
    forecast_days: "7"
  });

  const response = await fetch(`${WEATHER_API_URL}?${params.toString()}`, { signal });
  if (!response.ok) {
    throw new Error(`Weather service error (HTTP ${response.status}).`);
  }

  return response.json();
}

function setLoadingState(isLoading) {
  loadingIndicator.classList.toggle("hidden", !isLoading);
  dashboardContent.classList.toggle("is-loading", isLoading);
  searchBtn.disabled = isLoading;
  refreshBtn.disabled = isLoading;
}

function showStatusMessage(message) {
  statusMessage.textContent = message;
  statusBanner.classList.remove("hidden");
}

function clearStatusMessage() {
  statusBanner.classList.add("hidden");
  statusMessage.textContent = "";
}

function updateDynamicBackground(weatherCode, isDay) {
  const info = getWeatherInfo(weatherCode, isDay);
  const theme = info.theme === "clear" ? (isDay ? "clear-day" : "clear-night") : info.theme;
  document.body.setAttribute("data-weather-theme", theme);
}

function renderCurrentWeather(location, weatherData) {
  const { current, daily, timezone } = weatherData;
  const weatherInfo = getWeatherInfo(current.weather_code, current.is_day);

  cityNameEl.textContent = location.name;

  const metaParts = [location.admin1, location.country].filter(Boolean);
  locationMetaEl.textContent = metaParts.join(", ") || "Selected Location";
  localDatetimeEl.textContent = formatLocationDateTime(timezone);

  currentIconEl.innerHTML = getWeatherIconSvg(weatherInfo.icon);
  currentTempEl.textContent = Math.round(current.temperature_2m);
  weatherConditionEl.textContent = weatherInfo.label;
  feelsLikeEl.textContent = `Feels like ${Math.round(current.apparent_temperature)}°C`;

  const todayMax = daily.temperature_2m_max[0];
  const todayMin = daily.temperature_2m_min[0];
  tempMaxEl.textContent = `H: ${Math.round(todayMax)}°`;
  tempMinEl.textContent = `L: ${Math.round(todayMin)}°`;
}

function renderWeatherMetrics(weatherData) {
  const { current, daily } = weatherData;

  metricHumidityEl.textContent = `${Math.round(current.relative_humidity_2m)}%`;
  metricHumidityDescEl.textContent = getHumidityDescription(current.relative_humidity_2m);

  metricWindSpeedEl.textContent = `${Math.round(current.wind_speed_10m)} km/h`;
  metricWindDirEl.textContent = `Direction: ${getWindDirectionLabel(current.wind_direction_10m)}`;

  metricPressureEl.textContent = `${Math.round(current.pressure_msl)} hPa`;

  if (typeof current.visibility === "number" && !Number.isNaN(current.visibility)) {
    const visibilityKm = (current.visibility / 1000).toFixed(1);
    metricVisibilityEl.textContent = `${visibilityKm} km`;
  } else {
    metricVisibilityEl.textContent = "N/A";
  }

  const uvMax = daily.uv_index_max ? daily.uv_index_max[0] : null;
  if (typeof uvMax === "number" && !Number.isNaN(uvMax)) {
    metricUvEl.textContent = uvMax.toFixed(1);
    metricUvDescEl.textContent = getUvDescription(uvMax);
  } else {
    metricUvEl.textContent = "--";
    metricUvDescEl.textContent = "Unavailable";
  }

  const sunrise = daily.sunrise ? formatTimeOnly(daily.sunrise[0]) : "--";
  const sunset = daily.sunset ? formatTimeOnly(daily.sunset[0]) : "--";
  metricSunriseEl.textContent = sunrise;
  metricSunsetEl.textContent = `Sunset: ${sunset}`;
}

function renderHourlyForecast(hourly, currentTime) {
  hourlyListEl.innerHTML = "";

  const currentHourPrefix = currentTime ? currentTime.slice(0, 13) : "";
  let startIndex = hourly.time.findIndex((timeStr) => timeStr.startsWith(currentHourPrefix));
  if (startIndex === -1) {
    startIndex = 0;
  }

  const endIndex = Math.min(startIndex + 24, hourly.time.length);
  const fragment = document.createDocumentFragment();

  for (let i = startIndex; i < endIndex; i += 1) {
    const isNow = i === startIndex;
    const item = document.createElement("div");
    item.className = isNow ? "hourly-item is-now" : "hourly-item";

    const timeEl = document.createElement("span");
    timeEl.className = "hourly-time";
    timeEl.textContent = isNow ? "Now" : formatHourLabel(hourly.time[i]);

    const iconEl = document.createElement("div");
    iconEl.className = "hourly-icon";
    const info = getWeatherInfo(hourly.weather_code[i], hourly.is_day[i]);
    iconEl.innerHTML = getWeatherIconSvg(info.icon);

    const precipEl = document.createElement("span");
    precipEl.className = "hourly-precip";
    const precipChance = hourly.precipitation_probability
      ? hourly.precipitation_probability[i]
      : 0;
    precipEl.textContent = precipChance > 0 ? `${precipChance}%` : "";

    const tempEl = document.createElement("span");
    tempEl.className = "hourly-temp";
    tempEl.textContent = `${Math.round(hourly.temperature_2m[i])}°`;

    item.append(timeEl, iconEl, precipEl, tempEl);
    fragment.appendChild(item);
  }

  hourlyListEl.appendChild(fragment);
}

function renderDailyForecast(daily) {
  dailyListEl.innerHTML = "";

  const weekMin = Math.min(...daily.temperature_2m_min);
  const weekMax = Math.max(...daily.temperature_2m_max);
  const totalRange = Math.max(weekMax - weekMin, 1);

  const fragment = document.createDocumentFragment();

  for (let i = 0; i < daily.time.length; i += 1) {
    const row = document.createElement("div");
    row.className = "daily-row";

    const dayEl = document.createElement("span");
    dayEl.className = "daily-day";
    dayEl.textContent = formatDayName(daily.time[i], i);

    const condWrap = document.createElement("div");
    condWrap.className = "daily-condition";

    const iconEl = document.createElement("div");
    iconEl.className = "daily-icon";
    const info = getWeatherInfo(daily.weather_code[i], 1);
    iconEl.innerHTML = getWeatherIconSvg(info.icon);

    const descEl = document.createElement("span");
    descEl.className = "daily-desc";
    descEl.textContent = info.label;

    condWrap.append(iconEl, descEl);

    const precipEl = document.createElement("span");
    precipEl.className = "daily-precip";
    const dailyPrecip = daily.precipitation_probability_max
      ? daily.precipitation_probability_max[i]
      : 0;
    precipEl.textContent = dailyPrecip > 0 ? `${dailyPrecip}%` : "";

    const tempsWrap = document.createElement("div");
    tempsWrap.className = "daily-temps";

    const minVal = daily.temperature_2m_min[i];
    const maxVal = daily.temperature_2m_max[i];

    const minEl = document.createElement("span");
    minEl.className = "daily-min";
    minEl.textContent = `${Math.round(minVal)}°`;

    const barTrack = document.createElement("div");
    barTrack.className = "temp-bar-track";

    const barFill = document.createElement("div");
    barFill.className = "temp-bar-fill";
    const leftPercent = ((minVal - weekMin) / totalRange) * 100;
    const widthPercent = Math.max(((maxVal - minVal) / totalRange) * 100, 8);
    barFill.style.left = `${leftPercent}%`;
    barFill.style.width = `${widthPercent}%`;
    barTrack.appendChild(barFill);

    const maxEl = document.createElement("span");
    maxEl.className = "daily-max";
    maxEl.textContent = `${Math.round(maxVal)}°`;

    tempsWrap.append(minEl, barTrack, maxEl);
    row.append(dayEl, condWrap, precipEl, tempsWrap);
    fragment.appendChild(row);
  }

  dailyListEl.appendChild(fragment);
}

function renderWeatherDashboard(location, weatherData) {
  updateDynamicBackground(weatherData.current.weather_code, weatherData.current.is_day);
  renderCurrentWeather(location, weatherData);
  renderWeatherMetrics(weatherData);
  renderHourlyForecast(weatherData.hourly, weatherData.current.time);
  renderDailyForecast(weatherData.daily);
}

function formatErrorMessage(error) {
  if (error instanceof TypeError) {
    return "Network error: Unable to reach the weather service. Please check your internet connection.";
  }
  return error.message || "Something went wrong while fetching weather data.";
}

async function loadWeatherForCity(cityName) {
  const trimmedCity = cityName.trim();
  if (!trimmedCity) {
    showStatusMessage("Please enter a city name before searching.");
    cityInput.focus();
    return;
  }

  if (activeController) {
    activeController.abort();
  }

  const controller = new AbortController();
  activeController = controller;
  const requestId = ++latestRequestId;

  clearStatusMessage();
  setLoadingState(true);

  try {
    const location = await fetchCityCoordinates(trimmedCity, controller.signal);
    const weatherData = await fetchWeatherData(
      location.latitude,
      location.longitude,
      controller.signal
    );

    if (requestId !== latestRequestId) {
      return;
    }

    currentLocation = location;
    renderWeatherDashboard(location, weatherData);
  } catch (error) {
    if (error.name === "AbortError" || requestId !== latestRequestId) {
      return;
    }
    showStatusMessage(formatErrorMessage(error));
  } finally {
    if (requestId === latestRequestId) {
      setLoadingState(false);
    }
  }
}

async function refreshCurrentWeather() {
  if (!currentLocation) {
    await loadWeatherForCity(DEFAULT_CITY);
    return;
  }

  if (activeController) {
    activeController.abort();
  }

  const controller = new AbortController();
  activeController = controller;
  const requestId = ++latestRequestId;

  clearStatusMessage();
  setLoadingState(true);

  try {
    const weatherData = await fetchWeatherData(
      currentLocation.latitude,
      currentLocation.longitude,
      controller.signal
    );

    if (requestId !== latestRequestId) {
      return;
    }

    renderWeatherDashboard(currentLocation, weatherData);
  } catch (error) {
    if (error.name === "AbortError" || requestId !== latestRequestId) {
      return;
    }
    showStatusMessage(formatErrorMessage(error));
  } finally {
    if (requestId === latestRequestId) {
      setLoadingState(false);
    }
  }
}

searchForm.addEventListener("submit", (event) => {
  event.preventDefault();
  loadWeatherForCity(cityInput.value);
});

refreshBtn.addEventListener("click", () => {
  refreshCurrentWeather();
});

quickCityButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const city = button.dataset.city;
    cityInput.value = city;
    loadWeatherForCity(city);
  });
});

document.addEventListener("DOMContentLoaded", () => {
  loadWeatherForCity(DEFAULT_CITY);
});
