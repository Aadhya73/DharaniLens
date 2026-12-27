export type GeoCoordinates = {
  latitude: number;
  longitude: number;
};

export type ScenePhase =
  | "dawn"
  | "day"
  | "golden"
  | "dusk"
  | "night";

export type WeatherType =
  | "clear"
  | "cloudy"
  | "overcast"
  | "rain"
  | "heavy-rain"
  | "drizzle"
  | "snow"
  | "thunderstorm"
  | "fog"
  | "windy"
  | "unknown";

export type MoonPhase =
  | "New Moon"
  | "Waxing Crescent"
  | "First Quarter"
  | "Waxing Gibbous"
  | "Full Moon"
  | "Waning Gibbous"
  | "Last Quarter"
  | "Waning Crescent";

export type SceneState = {
  phase: ScenePhase;
  weather: WeatherType;
  localTime: string;
  date: string;
  timezone: string;
  sunPosition: {
    x: number;
    y: number;
    altitude: number;
    azimuth: number;
    visible: boolean;
  };
  moonPhase: MoonPhase;
  moonIllumination: number;
  moonAge: number;
  temperature: number | null;
  windSpeed: number | null;
  weatherDescription: string;
  coordinates: GeoCoordinates | null;
  locationName: string;
  locationAvailable: boolean;
};

const DEG = Math.PI / 180;
const RAD = 180 / Math.PI;
const LUNAR_CYCLE_DAYS = 29.530588853;
const KNOWN_NEW_MOON_UTC = Date.UTC(2000, 0, 6, 18, 14);

function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(max, value));
}

function normalize(value: number) {
  return ((value % 360) + 360) % 360;
}

function dayOfYear(date: Date) {
  const start = Date.UTC(date.getUTCFullYear(), 0, 0);
  return Math.floor((date.getTime() - start) / 86400000);
}

/**
 * Approximate solar position based on the NOAA fractional-year equations.
 * Coordinates are visitor latitude/longitude; calculations use UTC.
 */
function solarPosition(date: Date, coordinates: GeoCoordinates) {
  const latitude = coordinates.latitude * DEG;
  const longitude = coordinates.longitude;
  const day = dayOfYear(date);

  const hour =
    date.getUTCHours() +
    date.getUTCMinutes() / 60 +
    date.getUTCSeconds() / 3600;

  const gamma = (2 * Math.PI / 365) * (day - 1 + (hour - 12) / 24);

  const equationOfTime =
    229.18 *
    (0.000075 +
      0.001868 * Math.cos(gamma) -
      0.032077 * Math.sin(gamma) -
      0.014615 * Math.cos(2 * gamma) -
      0.040849 * Math.sin(2 * gamma));

  const declination =
    0.006918 -
    0.399912 * Math.cos(gamma) +
    0.070257 * Math.sin(gamma) -
    0.006758 * Math.cos(2 * gamma) +
    0.000907 * Math.sin(2 * gamma) -
    0.002697 * Math.cos(3 * gamma) +
    0.00148 * Math.sin(3 * gamma);

  const solarMinutes = hour * 60 + equationOfTime + 4 * longitude;
  const hourAngle = (solarMinutes / 4 - 180) * DEG;

  const cosZenith =
    Math.sin(latitude) * Math.sin(declination) +
    Math.cos(latitude) * Math.cos(declination) * Math.cos(hourAngle);

  const altitude = 90 - Math.acos(clamp(cosZenith, -1, 1)) * RAD;

  const azimuth = normalize(
    Math.atan2(
      Math.sin(hourAngle),
      Math.cos(hourAngle) * Math.sin(latitude) -
        Math.tan(declination) * Math.cos(latitude)
    ) * RAD + 180
  );

  return { altitude, azimuth, visible: altitude > -6 };
}

/**
 * Approximate lunar phase using a known new-moon epoch and the mean synodic
 * month. It is suitable for a visual hero, not astronomical observation.
 */
function lunarPhase(date: Date) {
  const days = (date.getTime() - KNOWN_NEW_MOON_UTC) / 86400000;
  const age = ((days % LUNAR_CYCLE_DAYS) + LUNAR_CYCLE_DAYS) % LUNAR_CYCLE_DAYS;
  const fraction = age / LUNAR_CYCLE_DAYS;
  const illumination = (1 - Math.cos(2 * Math.PI * fraction)) / 2;

  let phase: MoonPhase;

  if (fraction < 0.035 || fraction >= 0.965) phase = "New Moon";
  else if (fraction < 0.215) phase = "Waxing Crescent";
  else if (fraction < 0.285) phase = "First Quarter";
  else if (fraction < 0.465) phase = "Waxing Gibbous";
  else if (fraction < 0.535) phase = "Full Moon";
  else if (fraction < 0.715) phase = "Waning Gibbous";
  else if (fraction < 0.785) phase = "Last Quarter";
  else phase = "Waning Crescent";

  return {
    phase,
    illumination: Math.round(illumination * 100),
    age,
  };
}

function solarPhase(altitude: number): ScenePhase {
  if (altitude < -6) return "night";
  if (altitude < 5) return "dawn";
  if (altitude < 15) return "golden";
  return "day";
}

export function getSolarScene(
  date: Date,
  coordinates: GeoCoordinates | null,
  timezone = Intl.DateTimeFormat().resolvedOptions().timeZone
): SceneState {
  const moon = lunarPhase(date);

  if (!coordinates) {
    return {
      phase: "day",
      weather: "unknown",
      localTime: date.toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      }),
      date: date.toLocaleDateString(),
      timezone,
      sunPosition: {
        x: 50,
        y: 45,
        altitude: 0,
        azimuth: 180,
        visible: false,
      },
      moonPhase: moon.phase,
      moonIllumination: moon.illumination,
      moonAge: moon.age,
      temperature: null,
      windSpeed: null,
      weatherDescription: "Location unavailable",
      coordinates: null,
      locationName: "Location unavailable",
      locationAvailable: false,
    };
  }

  const sun = solarPosition(date, coordinates);

  return {
    phase: solarPhase(sun.altitude),
    weather: "unknown",
    localTime: date.toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
      timeZone: timezone,
    }),
    date: date.toLocaleDateString([], { timeZone: timezone }),
    timezone,
    sunPosition: {
      x: clamp(50 + Math.sin(sun.azimuth * DEG) * 43, 5, 95),
      y: clamp(75 - sun.altitude * 1.25, 8, 82),
      altitude: sun.altitude,
      azimuth: sun.azimuth,
      visible: sun.visible,
    },
    moonPhase: moon.phase,
    moonIllumination: moon.illumination,
    moonAge: moon.age,
    temperature: null,
    windSpeed: null,
    weatherDescription: "Loading weather",
    coordinates,
    locationName: "Your location",
    locationAvailable: true,
  };
}

export function getWeatherType(code: number): WeatherType {
  if (code === 0) return "clear";
  if (code === 1 || code === 2) return "cloudy";
  if (code === 3) return "overcast";
  if (code === 45 || code === 48) return "fog";
  if ([51, 53, 55, 56, 57].includes(code)) return "drizzle";
  if ([61, 63, 66, 80, 81].includes(code)) return "rain";
  if ([65, 67, 82].includes(code)) return "heavy-rain";
  if ([71, 73, 75, 77, 85, 86].includes(code)) return "snow";
  if ([95, 96, 99].includes(code)) return "thunderstorm";
  return "unknown";
}

export function getWeatherDescription(weather: WeatherType) {
  const descriptions: Record<WeatherType, string> = {
    clear: "Clear sky",
    cloudy: "Partly cloudy",
    overcast: "Overcast",
    rain: "Rain",
    "heavy-rain": "Heavy rain",
    drizzle: "Light drizzle",
    snow: "Snow",
    thunderstorm: "Thunderstorm",
    fog: "Fog",
    windy: "Windy",
    unknown: "Weather unavailable",
  };

  return descriptions[weather];
}

type WeatherResult = {
  weather: WeatherType;
  temperature: number | null;
  windSpeed: number | null;
  description: string;
  timezone: string | null;
};

export async function getCurrentWeather(
  coordinates: GeoCoordinates
): Promise<WeatherResult> {
  try {
    const params = new URLSearchParams({
      latitude: String(coordinates.latitude),
      longitude: String(coordinates.longitude),
      current: "temperature_2m,weather_code,wind_speed_10m",
      timezone: "auto",
    });

    const response = await fetch(
      `https://api.open-meteo.com/v1/forecast?${params}`,
      { cache: "no-store" }
    );

    if (!response.ok) throw new Error("Weather request failed");

    const data = await response.json();
    const current = data.current;

    if (!current) throw new Error("Weather data is missing");

    const temperature = Number(current.temperature_2m);
    const windSpeed = Number(current.wind_speed_10m);
    let weather = getWeatherType(Number(current.weather_code));

    // Use a separate windy state only when no stronger precipitation/fog
    // condition is active, so rain and snow visuals are not hidden.
    if (
      windSpeed >= 30 &&
      ["clear", "cloudy", "overcast"].includes(weather)
    ) {
      weather = "windy";
    }

    return {
      weather,
      temperature: Number.isFinite(temperature) ? temperature : null,
      windSpeed: Number.isFinite(windSpeed) ? windSpeed : null,
      description: getWeatherDescription(weather),
      timezone: typeof data.timezone === "string" ? data.timezone : null,
    };
  } catch {
    return {
      weather: "unknown",
      temperature: null,
      windSpeed: null,
      description: "Weather unavailable",
      timezone: null,
    };
  }
}

export function getVisitorCoordinates(): Promise<GeoCoordinates> {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error("Geolocation is not supported"));
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        resolve({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        });
      },
      (error) => reject(error),
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 300000,
      }
    );
  });
}

export async function getLocationName(coordinates: GeoCoordinates) {
  try {
    const params = new URLSearchParams({
      latitude: String(coordinates.latitude),
      longitude: String(coordinates.longitude),
      localityLanguage: "en",
    });

    const response = await fetch(
      `https://api.bigdatacloud.net/data/reverse-geocode-client?${params}`,
      { cache: "no-store" }
    );

    if (!response.ok) return "Your location";

    const data = await response.json();

    return (
      data.city ||
      data.locality ||
      data.principalSubdivision ||
      "Your location"
    );
  } catch {
    return "Your location";
  }
}
