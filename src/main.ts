import "./style.css";

const GEOCODING_URL = "https://geocoding-api.open-meteo.com/v1/search";
const FORECAST_URL = "https://api.open-meteo.com/v1/forecast";

interface Location {
  name: string;
  latitude: number;
  longitude: number;
  country: string;
}

interface GeocodingResponse {
  results: Location[];
}

interface CurrentWeather {
  temperature_2m: number;
  weather_code: number;
}

interface CurrentUnits {
  temperature_2m: string;
}

interface ForecastResponse {
  current: CurrentWeather;
  current_units: CurrentUnits;
}

interface Forecast {
  temperature: number;
  unit: string;
  description: string;
}

async function getWeatherForecast(event: Event): Promise<void> {
  event.preventDefault();
  const input = document.getElementById("city") as HTMLInputElement;
  const city: string = input.value.trim();
  input.value = "";
  await getLocation(city);
}

async function getLocation(city: string): Promise<void> {
  try {
    const response = await fetch(
      `${GEOCODING_URL}?name=${encodeURIComponent(city)}&count=1`,
    );
    const data: GeocodingResponse = await response.json();
    const location: Location = data.results[0];
    await getCurrentWeather(location);
  } catch (err) {
    console.error(err);
  }
}

function weatherCodeToDescription(code: number): string {
  const descriptions: Record<number, string> = {
    0: "Clear sky",
    1: "Mainly clear",
    2: "Partly cloudy",
    3: "Overcast",
    45: "Foggy",
    48: "Depositing rime fog",
    51: "Light drizzle",
    53: "Moderate drizzle",
    55: "Dense drizzle",
    61: "Slight rain",
    63: "Moderate rain",
    65: "Heavy rain",
    71: "Slight snowfall",
    73: "Moderate snowfall",
    75: "Heavy snowfall",
    80: "Slight rain showers",
    81: "Moderate rain showers",
    82: "Violent rain showers",
    95: "Thunderstorm",
    96: "Thunderstorm with slight hail",
    99: "Thunderstorm with heavy hail",
  };
  return descriptions[code] ?? "Unknown";
}

async function getCurrentWeather(location: Location): Promise<void> {
  try {
    const url = `${FORECAST_URL}?latitude=${location.latitude}&longitude=${location.longitude}&current=temperature_2m,weather_code`;
    const response = await fetch(url);
    const data: ForecastResponse = await response.json();
    const forecast: Forecast = {
      temperature: data.current.temperature_2m,
      unit: data.current_units.temperature_2m,
      description: weatherCodeToDescription(data.current.weather_code),
    };
    updateUI(location, forecast);
  } catch (err) {
    console.error(err);
  }
}


function updateUI(location: Location, forecast: Forecast): void {
  (document.getElementById("name") as HTMLElement).innerText = location.name;
  (document.getElementById("condition") as HTMLElement).innerText =
    forecast.description;
  (document.getElementById("temperature") as HTMLElement).innerHTML =
    `${forecast.temperature} &#8451;`;
}

(document.getElementById("search") as HTMLFormElement).addEventListener(
  "submit",
  getWeatherForecast,
);
