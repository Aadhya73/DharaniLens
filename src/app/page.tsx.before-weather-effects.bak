
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronDown,
  FileText,
  Globe2,
  Layers3,
  Map,
  Menu,
  ScanSearch,
  ShieldCheck,
  Sparkles,
  X,
  ZoomIn,
} from "lucide-react";

const parcels = [
  {
    id: "GATA-124",
    name: "North field",
    owner: "Rajesh Kumar",
    area: "0.842 ha",
    village: "Bakshi Ka Talab",
    status: "Records aligned",
    color: "#b6d98c",
    details: "Khatauni and Khasra references available.",
  },
  {
    id: "GATA-125",
    name: "Central field",
    owner: "Priya Sharma",
    area: "1.216 ha",
    village: "Bakshi Ka Talab",
    status: "Needs review",
    color: "#e5bd72",
    details: "Area figures differ between sample records.",
  },
  {
    id: "GATA-126",
    name: "South field",
    owner: "Amit Verma",
    area: "0.674 ha",
    village: "Bakshi Ka Talab",
    status: "Records aligned",
    color: "#9bc9a4",
    details: "Sample parcel with matching document references.",
  },
];

const documents = [
  {
    name: "Khatauni",
    subtitle: "Record of rights",
    ref: "KH-2026-0142",
    fields: [
      ["Recorded owner", "Rajesh Kumar"],
      ["Gata number", "124"],
      ["Recorded area", "0.842 hectare"],
      ["Village", "Bakshi Ka Talab"],
    ],
  },
  {
    name: "Khasra",
    subtitle: "Plot details",
    ref: "KS-2026-0098",
    fields: [
      ["Recorded owner", "Rajesh Kumar"],
      ["Gata number", "124"],
      ["Recorded area", "0.842 hectare"],
      ["Village", "Bakshi Ka Talab"],
    ],
  },
  {
    name: "Registry",
    subtitle: "Sale deed",
    ref: "RG-2026-0031",
    fields: [
      ["Buyer name", "Rajesh Kumar"],
      ["Gata number", "124"],
      ["Recorded area", "0.825 hectare"],
      ["Village", "Bakshi Ka Talab"],
    ],
  },
];

const comparisons = [
  {
    label: "Owner name",
    values: ["Rajesh Kumar", "Rajesh Kumar", "Rajesh Kumar"],
    result: "Match",
  },
  {
    label: "Gata number",
    values: ["124", "124", "124"],
    result: "Match",
  },
  {
    label: "Land area",
    values: ["0.842 ha", "0.842 ha", "0.825 ha"],
    result: "Review",
  },
  {
    label: "Village",
    values: ["Bakshi Ka Talab", "Bakshi Ka Talab", "Bakshi Ka Talab"],
    result: "Match",
  },
];

type ScenePhase = "night" | "dawn" | "day" | "golden" | "dusk";

type MoonPhase =
  | "new-moon"
  | "waxing-crescent"
  | "first-quarter"
  | "waxing-gibbous"
  | "full-moon"
  | "waning-gibbous"
  | "last-quarter"
  | "waning-crescent";

type WeatherType =
  | "clear"
  | "cloudy"
  | "overcast"
  | "drizzle"
  | "rain"
  | "heavy-rain"
  | "thunderstorm"
  | "snow"
  | "fog"
  | "windy";

type WeatherData = {
  type: WeatherType;
  temperature: number;
  windSpeed: number;
  description: string;
};

function classifyWeather(
  code: number,
  windSpeed: number
): {
  type: WeatherType;
  description: string;
} {
  if (code === 0) {
    return windSpeed >= 30
      ? { type: "windy", description: "Clear and windy" }
      : { type: "clear", description: "Clear sky" };
  }

  if (code === 1 || code === 2) {
    return windSpeed >= 30
      ? { type: "windy", description: "Partly cloudy and windy" }
      : { type: "cloudy", description: "Partly cloudy" };
  }

  if (code === 3) {
    return { type: "overcast", description: "Overcast sky" };
  }

  if (code === 45 || code === 48) {
    return { type: "fog", description: "Foggy conditions" };
  }

  if (code >= 51 && code <= 57) {
    return { type: "drizzle", description: "Drizzle" };
  }

  if (code === 65 || code === 82) {
    return { type: "heavy-rain", description: "Heavy rainfall" };
  }

  if ([61, 63, 66, 67, 80, 81].includes(code)) {
    return { type: "rain", description: "Rain showers" };
  }

  if ([71, 73, 75, 77, 85, 86].includes(code)) {
    return { type: "snow", description: "Snowfall" };
  }

  if ([95, 96, 99].includes(code)) {
    return { type: "thunderstorm", description: "Thunderstorm" };
  }

  return { type: "clear", description: "Weather unavailable" };
}

async function fetchLiveWeather(
  latitude: number,
  longitude: number
): Promise<WeatherData | null> {
  try {
    const params = new URLSearchParams({
      latitude: String(latitude),
      longitude: String(longitude),
      current: "temperature_2m,weather_code,wind_speed_10m",
      timezone: "auto",
    });

    const response = await fetch(
      `https://api.open-meteo.com/v1/forecast?${params}`,
      { cache: "no-store" }
    );

    if (!response.ok) {
      throw new Error("Weather request failed");
    }

    const data = await response.json();
    const current = data.current;

    if (
      typeof current?.temperature_2m !== "number" ||
      typeof current?.weather_code !== "number" ||
      typeof current?.wind_speed_10m !== "number"
    ) {
      return null;
    }

    const result = classifyWeather(
      current.weather_code,
      current.wind_speed_10m
    );

    return {
      type: result.type,
      temperature: current.temperature_2m,
      windSpeed: current.wind_speed_10m,
      description: result.description,
    };
  } catch (error) {
    console.error("Weather fetch failed:", error);
    return null;
  }
}

type SceneState = {
  phase: ScenePhase;
  sunX: number;
  sunY: number;
  moonX: number;
  moonY: number;
  locationLabel: string;
  localTime: string;
  daylight: boolean;
  moonPhase: MoonPhase;
  moonIllumination: number;
  moonAge: number;
};

// Solar calculations use UTC + longitude, so the sun follows the visitor's
// actual geographic position even when their device timezone differs.
function getSolarScene(
  date: Date,
  latitude: number,
  longitude: number,
  timeZone: string
): SceneState {
  const dayOfYear = Math.floor(
    (Date.UTC(
      date.getUTCFullYear(),
      date.getUTCMonth(),
      date.getUTCDate()
    ) -
      Date.UTC(date.getUTCFullYear(), 0, 0)) /
      86400000
  );

  const utcHour =
    date.getUTCHours() +
    date.getUTCMinutes() / 60 +
    date.getUTCSeconds() / 3600;

  const gamma =
    (2 * Math.PI / 365) * (dayOfYear - 1 + (utcHour - 12) / 24);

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

  const latitudeRadians = (latitude * Math.PI) / 180;
  const utcMinutes = utcHour * 60;
  const solarMinutes = utcMinutes + equationOfTime + 4 * longitude;
  const hourAngle = ((solarMinutes / 4 - 180) * Math.PI) / 180;

  const sinAltitude =
    Math.sin(latitudeRadians) * Math.sin(declination) +
    Math.cos(latitudeRadians) *
      Math.cos(declination) *
      Math.cos(hourAngle);

  const altitude =
    (Math.asin(Math.max(-1, Math.min(1, sinAltitude))) * 180) / Math.PI;

  const sunriseArgument =
    (Math.cos((90.833 * Math.PI) / 180) -
      Math.sin(latitudeRadians) * Math.sin(declination)) /
    (Math.cos(latitudeRadians) * Math.cos(declination));

  const sunriseHourAngle =
    (Math.acos(Math.max(-1, Math.min(1, sunriseArgument))) * 180) /
    Math.PI;

  const solarNoonUtcMinutes =
    720 - 4 * longitude - equationOfTime;

  const sunriseUtcMinutes =
    solarNoonUtcMinutes - 4 * sunriseHourAngle;

  const sunsetUtcMinutes =
    solarNoonUtcMinutes + 4 * sunriseHourAngle;

  const daylightProgress = Math.max(
    0,
    Math.min(
      1,
      (utcMinutes - sunriseUtcMinutes) /
        Math.max(1, sunsetUtcMinutes - sunriseUtcMinutes)
    )
  );

  let phase: ScenePhase = "night";

  if (altitude > 8) {
    phase = "day";
  } else if (altitude > 0) {
    phase = "golden";
  } else if (altitude > -6) {
    phase = utcMinutes < sunriseUtcMinutes ? "dawn" : "dusk";
  }

  const sunX = 8 + daylightProgress * 84;
  const sunY = 64 - Math.sin(daylightProgress * Math.PI) * 48;

  const localHourText = new Intl.DateTimeFormat("en", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
    timeZone,
  }).format(date);

  const localHour = Number(
    new Intl.DateTimeFormat("en", {
      hour: "2-digit",
      hourCycle: "h23",
      timeZone,
    }).format(date)
  );

  const moonProgress = ((localHour + 12) % 24) / 24;

  // Synodic lunar cycle, anchored to a known new-moon epoch.
  const knownNewMoon = Date.UTC(2000, 0, 6, 18, 14);
  const synodicMonth = 29.530588853;

  const lunarAge =
    (((date.getTime() - knownNewMoon) / 86400000) % synodicMonth +
      synodicMonth) %
    synodicMonth;

  const lunarFraction = lunarAge / synodicMonth;

  const moonIllumination =
    (1 - Math.cos(2 * Math.PI * lunarFraction)) / 2;

  const phaseIndex = Math.floor(lunarFraction * 8 + 0.5) % 8;

  const moonPhases: MoonPhase[] = [
    "new-moon",
    "waxing-crescent",
    "first-quarter",
    "waxing-gibbous",
    "full-moon",
    "waning-gibbous",
    "last-quarter",
    "waning-crescent",
  ];

  return {
    phase,
    sunX,
    sunY,
    moonX: 10 + moonProgress * 80,
    moonY: 24 + Math.sin(moonProgress * Math.PI) * 17,
    locationLabel: `${latitude.toFixed(2)}°, ${longitude.toFixed(2)}°`,
    localTime: localHourText,
    daylight: altitude > -0.833,
    moonPhase: moonPhases[phaseIndex],
    moonIllumination,
    moonAge: lunarAge,
  };
}

const LUCKNOW_COORDS = {
  latitude: 26.8467,
  longitude: 80.9462,
};

export default function HomePage() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [selectedParcel, setSelectedParcel] = useState(0);
  const [activeLayer, setActiveLayer] = useState("Khasra");
  const [activeDocument, setActiveDocument] = useState(0);
  const [weather, setWeather] = useState<WeatherData | null>(null);

  const [scene, setScene] = useState<SceneState>(() =>
    getSolarScene(
      new Date(0),
      LUCKNOW_COORDS.latitude,
      LUCKNOW_COORDS.longitude,
      "Asia/Kolkata"
    )
  );

  const [locationName, setLocationName] = useState("LUCKNOW, INDIA");

  useEffect(() => {
    let active = true;

    let timer: ReturnType<typeof setInterval> | undefined;
    let weatherTimer: ReturnType<typeof setInterval> | undefined;

    const startClock = (
      latitude: number,
      longitude: number,
      timeZone: string
    ) => {
      const updateScene = () => {
        if (!active) return;

        setScene(
          getSolarScene(new Date(), latitude, longitude, timeZone)
        );
      };

      updateScene();
      timer = setInterval(updateScene, 15_000);
    };

    const resolveTimeZone = async (
      latitude: number,
      longitude: number
    ): Promise<string> => {
      try {
        const params = new URLSearchParams({
          latitude: String(latitude),
          longitude: String(longitude),
          current: "temperature_2m",
          timezone: "auto",
        });

        const response = await fetch(
          `https://api.open-meteo.com/v1/forecast?${params}`,
          { cache: "no-store" }
        );

        if (!response.ok) {
          throw new Error("Timezone lookup failed");
        }

        const data = await response.json();

        return typeof data.timezone === "string"
          ? data.timezone
          : Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
      } catch (error) {
        console.warn("Could not resolve location timezone:", error);

        return (
          Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC"
        );
      }
    };

    const resolveLocationName = async (
      latitude: number,
      longitude: number
    ) => {
      try {
        const params = new URLSearchParams({
          latitude: String(latitude),
          longitude: String(longitude),
          localityLanguage: "en",
        });

        const response = await fetch(
          `https://api.bigdatacloud.net/data/reverse-geocode-client?${params}`,
          { cache: "no-store" }
        );

        if (!response.ok) {
          throw new Error("Location lookup failed");
        }

        const data = await response.json();

        if (!active) return;

        const city =
          data.city ||
          data.locality ||
          data.localityInfo?.administrative?.[0]?.name;

        const region = data.principalSubdivision;
        const country = data.countryName;

        const readableName = [
          city,
          region && region !== city ? region : null,
          country,
        ]
          .filter(Boolean)
          .filter(
            (value, index, values) => values.indexOf(value) === index
          )
          .join(", ");

        setLocationName(
          readableName
            ? readableName.toUpperCase()
            : "DETECTED LOCATION"
        );
      } catch (error) {
        console.warn("Could not resolve city name:", error);

        if (active) {
          setLocationName("DETECTED LOCATION");
        }
      }
    };

    const updateWeather = async (
      latitude: number,
      longitude: number
    ) => {
      const latestWeather = await fetchLiveWeather(
        latitude,
        longitude
      );

      if (active && latestWeather) {
        setWeather(latestWeather);
      }
    };

    const useCoordinates = async (
      latitude: number,
      longitude: number
    ) => {
      if (!active) return;

      setLocationName("DETECTING CITY...");

      const timeZone = await resolveTimeZone(
        latitude,
        longitude
      );

      if (!active) return;

      startClock(latitude, longitude, timeZone);

      void updateWeather(latitude, longitude);

      if (weatherTimer) {
        clearInterval(weatherTimer);
      }

      weatherTimer = setInterval(() => {
        void updateWeather(latitude, longitude);
      }, 15 * 60 * 1000);

      void resolveLocationName(latitude, longitude);
    };

    const useLucknowFallback = () => {
      setLocationName("LUCKNOW, INDIA");

      startClock(
        LUCKNOW_COORDS.latitude,
        LUCKNOW_COORDS.longitude,
        "Asia/Kolkata"
      );

      void updateWeather(
        LUCKNOW_COORDS.latitude,
        LUCKNOW_COORDS.longitude
      );

      weatherTimer = setInterval(() => {
        void updateWeather(
          LUCKNOW_COORDS.latitude,
          LUCKNOW_COORDS.longitude
        );
      }, 15 * 60 * 1000);
    };

    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          if (!active) return;

          void useCoordinates(
            position.coords.latitude,
            position.coords.longitude
          );
        },
        () => {
          if (!active) return;
          useLucknowFallback();
        },
        {
          enableHighAccuracy: false,
          timeout: 10000,
          maximumAge: 30 * 60 * 1000,
        }
      );
    } else {
      useLucknowFallback();
    }

    return () => {
      active = false;

      if (timer) clearInterval(timer);
      if (weatherTimer) clearInterval(weatherTimer);
    };
  }, []);

  const parcel = parcels[selectedParcel];
  const document = documents[activeDocument];

  return (
    <main className="landing-v2">
      <header className="v2-header">
        <Link href="/" className="v2-brand">
          <span className="v2-brand-mark">
            <Map size={22} />
          </span>
          <span>
            <strong>DharaniLens</strong>
            <small>LAND RECORD INTELLIGENCE</small>
          </span>
        </Link>

        <nav className={`v2-nav ${menuOpen ? "open" : ""}`}>
          <a href="#explorer" onClick={() => setMenuOpen(false)}>
            Explore
          </a>
          <a href="#intelligence" onClick={() => setMenuOpen(false)}>
            Intelligence
          </a>
          <a href="#workflow" onClick={() => setMenuOpen(false)}>
            How it works
          </a>
          <Link href="/dashboard" onClick={() => setMenuOpen(false)}>
            Workspace <ArrowUpRight size={15} />
          </Link>
        </nav>

        <div className="v2-header-actions">
          <span className="v2-region">
            <Globe2 size={15} /> UTTAR PRADESH
          </span>
          <Link href="/create-case" className="v2-header-cta">
            Get started <ArrowUpRight size={16} />
          </Link>
          <button
            className="v2-menu-button"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Toggle navigation"
          >
            {menuOpen ? <X /> : <Menu />}
          </button>
        </div>
      </header>

      {/* HERO */}
      <section
        className={`v2-hero scene-${scene.phase} weather-${weather?.type ?? "clear"}`}
      >
        <div className="v2-hero-backdrop" aria-hidden="true">
          <svg
            className="v2-landscape-art"
            viewBox="0 0 1600 1000"
            preserveAspectRatio="xMidYMid slice"
            xmlns="http://www.w3.org/2000/svg"
          >
            <defs>
              <linearGradient id="dlSky" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#8bc9d1" />
                <stop offset=".55" stopColor="#f5c7a0" />
                <stop offset="1" stopColor="#f8dda0" />
              </linearGradient>
              <linearGradient id="dlWater" x1="0" y1="0" x2="1" y2="1">
                <stop stopColor="#70c6c2" />
                <stop offset="1" stopColor="#258b91" />
              </linearGradient>
              <linearGradient id="dlMeadow" x1="0" y1="0" x2="0" y2="1">
                <stop stopColor="#8fc76b" />
                <stop offset="1" stopColor="#397d4b" />
              </linearGradient>
              <filter id="dlSoft">
                <feGaussianBlur stdDeviation="18" />
              </filter>
              <pattern
                id="dlGrain"
                width="34"
                height="34"
                patternUnits="userSpaceOnUse"
              >
                <circle cx="5" cy="7" r="1.4" fill="#fff" opacity=".14" />
                <circle
                  cx="24"
                  cy="23"
                  r="1"
                  fill="#173f32"
                  opacity=".12"
                />
              </pattern>
            </defs>

            <rect width="1600" height="1000" fill="url(#dlSky)" />
            <circle
              cx="1230"
              cy="310"
              r="155"
              fill="#ffe9a4"
              opacity=".12"
              filter="url(#dlSoft)"
            />
            <path
              d="M0 430 Q190 350 360 405 T720 390 T1100 405 T1600 360 V650 H0Z"
              fill="#789b85"
              opacity=".72"
            />
            <path
              d="M0 500 Q210 405 420 470 T850 450 T1250 460 T1600 420 V690 H0Z"
              fill="#547f62"
            />
            <path
              d="M0 600 Q250 470 510 560 T970 520 T1350 535 T1600 490 V1000 H0Z"
              fill="url(#dlMeadow)"
            />
            <path
              d="M-100 650 C170 570 230 690 360 760 C500 835 520 900 710 1000 L-100 1000Z"
              fill="url(#dlWater)"
            />
            <path
              d="M-80 650 C180 570 240 690 370 760 C500 835 530 900 710 1000"
              fill="none"
              stroke="#b5e1c8"
              strokeWidth="13"
              opacity=".5"
            />

            <g
              stroke="#d9c994"
              strokeWidth="5"
              strokeLinecap="round"
              strokeLinejoin="round"
              opacity=".68"
              fill="none"
            >
              <path d="M330 565 C390 650 385 735 470 820 S555 930 585 1030" />
              <path d="M610 535 C665 630 640 730 730 815 S805 930 835 1030" />
              <path d="M890 530 C930 615 920 705 1005 790 S1085 925 1110 1030" />
              <path d="M1175 520 C1225 600 1200 700 1290 780 S1370 920 1400 1030" />
              <path d="M1450 510 C1480 600 1460 690 1530 770" />
              <path d="M190 700 C410 650 565 675 760 650 S1160 620 1600 690" />
              <path d="M300 835 C520 785 720 820 900 785 S1300 750 1600 810" />
              <path d="M570 955 C760 900 950 930 1130 895 S1430 875 1600 915" />
            </g>

            <g fill="#e7c96f" opacity=".76">
              <path d="M365 690 Q465 660 565 674 L608 785 Q510 812 430 820 Q385 760 365 690Z" />
              <path d="M760 570 Q850 548 935 558 L980 680 Q885 704 800 710 Q770 645 760 570Z" />
              <path d="M1085 720 Q1180 690 1280 700 L1320 825 Q1210 850 1120 850 Q1090 785 1085 720Z" />
              <path d="M805 855 Q900 820 985 832 L1030 950 Q940 980 855 975Z" />
            </g>

            <g fill="#a5cf78" opacity=".22">
              <path d="M90 740 Q210 690 330 730 L365 835 Q245 875 145 850Z" />
              <path d="M1320 550 Q1430 520 1530 555 L1570 650 Q1450 680 1360 650Z" />
            </g>

            <g>
              <g fill="#765b3e">
                <path d="M118 540l-8-86h18l8 86Z" />
                <path d="M1410 505l-5-82h17l5 82Z" />
                <path d="M1130 550l-4-66h14l4 66Z" />
                <path d="M705 548l-4-68h14l4 68Z" />
              </g>
              <g fill="#2f7049">
                <path d="M72 486q-24-26-4-54q-8-35 28-48q34-26 62 5q38 4 34 43q19 36-15 59q-37 22-105-5Z" />
                <path d="M1360 447q-22-24-5-48q-5-31 29-43q29-21 53 7q32 5 28 37q16 31-13 51q-34 18-92-4Z" />
                <path d="M1090 498q-18-21-3-42q-5-27 24-36q26-18 46 5q27 4 24 32q13 26-11 43q-28 15-80-2Z" />
                <path d="M665 495q-18-21-3-42q-5-27 24-36q26-18 46 5q27 4 24 32q13 26-11 43q-28 15-80-2Z" />
              </g>
              <g fill="#6eaa60">
                <ellipse cx="105" cy="445" rx="47" ry="32" />
                <ellipse cx="1440" cy="411" rx="48" ry="34" />
                <ellipse cx="1130" cy="470" rx="37" ry="27" />
                <ellipse cx="705" cy="466" rx="38" ry="27" />
              </g>
              <g fill="#a2c978" opacity=".72">
                <circle cx="82" cy="433" r="13" />
                <circle cx="119" cy="422" r="12" />
                <circle cx="1430" cy="395" r="14" />
                <circle cx="1460" cy="414" r="10" />
                <circle cx="1118" cy="455" r="9" />
                <circle cx="693" cy="450" r="10" />
              </g>
            </g>

            <g stroke="#87634c" strokeWidth="4" strokeLinejoin="round">
              <g>
                <path d="M500 590l38-34 40 34v42h-78Z" fill="#f2dfbd" />
                <path d="M490 590l48-42 49 42Z" fill="#b86f52" />
                <rect x="530" y="601" width="18" height="31" fill="#8a6247" />
                <rect x="507" y="600" width="14" height="13" fill="#9fc7c0" />
              </g>
              <g>
                <path d="M1260 610l34-30 38 30v38h-72Z" fill="#f2dfbd" />
                <path d="M1252 610l42-38 44 38Z" fill="#b86f52" />
                <rect x="1290" y="620" width="16" height="28" fill="#8a6247" />
                <rect x="1268" y="619" width="13" height="12" fill="#9fc7c0" />
              </g>
              <g>
                <path d="M900 760l31-28 34 28v35h-65Z" fill="#f2dfbd" />
                <path d="M892 760l39-35 41 35Z" fill="#b86f52" />
                <rect x="925" y="773" width="14" height="22" fill="#8a6247" />
              </g>
            </g>

            <g fill="#fff" opacity=".78">
              <path d="M160 145q25-35 54-7q22-31 53 2q36 3 32 30H150q-8-13 10-25Z" />
              <path d="M840 100q22-28 45-5q24-30 50 3q30 0 27 24H830q-7-12 10-22Z" />
              <path d="M1290 190q25-35 54-7q22-31 53 2q36 3 32 30h-149q-8-13 10-25Z" />
            </g>

            <rect width="1600" height="1000" fill="url(#dlGrain)" />
          </svg>
        </div>

        <div className="v2-sky-atmosphere" aria-hidden="true" />

        <div
          className="v2-sun"
          aria-hidden="true"
          style={{
            left: `${scene.sunX}%`,
            top: `${scene.sunY}%`,
            opacity: scene.daylight ? 1 : 0,
          }}
        />

        <div
          className={`v2-moon moon-${scene.moonPhase ?? "new-moon"}`}
          aria-hidden="true"
          data-illumination={(scene.moonIllumination ?? 0).toFixed(3)}
          title={`${(scene.moonPhase ?? "new-moon").replaceAll("-", " ")} · ${Math.round((scene.moonIllumination ?? 0) * 100)}% illuminated`}
          style={{
            left: `${scene.moonX}%`,
            top: `${scene.moonY}%`,
            opacity: scene.daylight ? 0 : 0.95,
            "--moon-illumination": scene.moonIllumination ?? 0,
          } as React.CSSProperties}
        />

        <div className="v2-stars" aria-hidden="true" />
        <div className="v2-cloud v2-cloud-one" aria-hidden="true" />
        <div className="v2-cloud v2-cloud-two" aria-hidden="true" />
        <div className="v2-weather-rain" aria-hidden="true" />
        <div className="v2-weather-snow" aria-hidden="true" />
        <div className="v2-weather-fog" aria-hidden="true" />
        <div className="v2-weather-wind" aria-hidden="true" />

        <svg
          className="v2-birds"
          viewBox="0 0 220 90"
          aria-hidden="true"
        >
          <g className="v2-bird-flock">
            <path d="M8 34 q9 -10 18 0 q9 -10 18 0" />
            <path d="M72 18 q8 -9 16 0 q8 -9 16 0" />
            <path d="M126 43 q7 -8 14 0 q7 -8 14 0" />
            <path d="M174 15 q6 -7 12 0 q6 -7 12 0" />
          </g>
        </svg>

        <div className="v2-hero-shade" />

        <div className="v2-hero-copy">
          <div className="v2-eyebrow">
            <span /> A CLEARER VIEW OF YOUR LAND
          </div>

          <h1>
            Your land has a story.
            <br />
            <em>Make every record count.</em>
          </h1>

          <p>
            Bring land documents, parcel details and record references
            together. Understand what matches, what differs and what
            needs a closer look.
          </p>

          <div className="v2-hero-actions">
            <Link href="/create-case" className="v2-button-primary">
              Start a land record review <ArrowUpRight size={18} />
            </Link>
            <a href="#explorer" className="v2-button-quiet">
              Explore the map <ArrowRight size={17} />
            </a>
          </div>

          <div className="v2-hero-note">
            <ShieldCheck size={16} />
            AI-assisted extraction. Evidence-led checks. Human review.
          </div>
        </div>

        <div className="v2-hero-stamp">
          <span>01 / 03</span>
          <span>LAND RECORD INTELLIGENCE</span>
        </div>

        <div className="v2-scene-status" aria-live="polite">
          <span className="v2-scene-status-dot" />
          {scene.localTime} · {locationName}
          {weather
            ? ` · ${Math.round(weather.temperature)}°C · ${weather.description}`
            : ""}
        </div>

        <a className="v2-scroll-cue" href="#explorer">
          DISCOVER THE PLATFORM <ChevronDown size={16} />
        </a>
      </section>

      {/* INTERACTIVE PARCEL EXPLORER */}
      <section className="v2-explorer section-wrap" id="explorer">
        <div className="v2-section-heading">
          <div>
            <span className="v2-kicker">01 — PARCEL EXPLORER</span>
            <h2>
              See the land.
              <br />
              <em>Understand the details.</em>
            </h2>
          </div>
          <p>
            Explore a sample parcel map. Select a field and switch
            between record layers to see how land information can
            be organised in one workspace.
          </p>
        </div>

        <div className="v2-explorer-layout">
          <div className="v2-map-panel">
            <div className="v2-map-toolbar">
              <div>
                <span className="v2-map-live-dot" />
                SAMPLE PARCEL VIEW
              </div>
              <span className="v2-map-location">
                Lucknow · Uttar Pradesh
              </span>
            </div>

            <div className="v2-map-canvas">
              <div className="v2-map-grid" />

              <svg
                className="v2-parcel-svg"
                viewBox="0 0 720 470"
                role="group"
                aria-label="Interactive sample parcel map"
              >
                <path
                  d="M0 330 C130 285 190 365 300 315 S510 260 720 300"
                  fill="none"
                  stroke="#d5e2c1"
                  strokeWidth="26"
                  opacity=".8"
                />
                <path
                  d="M0 330 C130 285 190 365 300 315 S510 260 720 300"
                  fill="none"
                  stroke="#a8c18d"
                  strokeWidth="2"
                  strokeDasharray="8 8"
                />

                <path
                  d="M65 35 L270 45 L245 205 L75 220 Z"
                  className={`v2-parcel-shape ${selectedParcel === 0 ? "selected" : ""}`}
                  fill={selectedParcel === 0 ? "#b6d98c" : "#d0dfb6"}
                  onClick={() => setSelectedParcel(0)}
                />
                <path
                  d="M270 45 L500 30 L515 200 L245 205 Z"
                  className={`v2-parcel-shape ${selectedParcel === 1 ? "selected" : ""}`}
                  fill={selectedParcel === 1 ? "#e5bd72" : "#d6d9ad"}
                  onClick={() => setSelectedParcel(1)}
                />
                <path
                  d="M500 30 L665 65 L650 235 L515 200 Z"
                  className={`v2-parcel-shape ${selectedParcel === 2 ? "selected" : ""}`}
                  fill={selectedParcel === 2 ? "#9bc9a4" : "#c5d9b5"}
                  onClick={() => setSelectedParcel(2)}
                />
                <path
                  d="M75 220 L245 205 L300 315 L110 360 Z"
                  fill="#d9dfb8"
                  className="v2-parcel-shape"
                  onClick={() => setSelectedParcel(0)}
                />
                <path
                  d="M245 205 L515 200 L510 330 L300 315 Z"
                  fill="#c8d9aa"
                  className="v2-parcel-shape"
                  onClick={() => setSelectedParcel(1)}
                />
                <path
                  d="M515 200 L650 235 L670 365 L510 330 Z"
                  fill="#d8dfb9"
                  className="v2-parcel-shape"
                  onClick={() => setSelectedParcel(2)}
                />

                <g className="v2-map-label">
                  <text x="145" y="120">GATA 124</text>
                  <text x="345" y="115">GATA 125</text>
                  <text x="540" y="125">GATA 126</text>
                  <text x="165" y="275">FIELD A</text>
                  <text x="350" y="265">FIELD B</text>
                  <text x="555" y="285">FIELD C</text>
                </g>

                <g className="v2-map-road">
                  <path d="M30 400 L220 345 L420 370 L690 400" />
                  <path d="M225 0 L240 470" />
                </g>
              </svg>

              <div className="v2-map-compass">N ↑</div>
              <div className="v2-map-scale">
                SAMPLE BOUNDARIES · NOT FOR LEGAL USE
              </div>
              <div className="v2-map-zoom">
                <ZoomIn size={17} />
              </div>
            </div>

            <div className="v2-layer-bar">
              <span>MAP LAYER</span>
              {["Khasra", "Khatauni", "Registry"].map((layer) => (
                <button
                  key={layer}
                  className={activeLayer === layer ? "active" : ""}
                  onClick={() => setActiveLayer(layer)}
                >
                  {layer}
                </button>
              ))}
            </div>
          </div>

          <aside className="v2-parcel-panel">
            <div className="v2-panel-overline">
              <span>SELECTED PARCEL</span>
              <span className="v2-sample-tag">DEMO DATA</span>
            </div>

            <div className="v2-parcel-id">{parcel.id}</div>
            <h3>{parcel.name}</h3>
            <p className="v2-parcel-village">
              {parcel.village}, Lucknow
            </p>

            <div className="v2-parcel-status">
              <span className={selectedParcel === 1 ? "warning" : ""} />
              {parcel.status}
            </div>

            <div className="v2-parcel-facts">
              <div>
                <span>Recorded owner</span>
                <strong>{parcel.owner}</strong>
              </div>
              <div>
                <span>Recorded area</span>
                <strong>{parcel.area}</strong>
              </div>
              <div>
                <span>Active layer</span>
                <strong>{activeLayer}</strong>
              </div>
            </div>

            <p className="v2-parcel-description">{parcel.details}</p>

            <div className="v2-parcel-selector">
              <span>SELECT ANOTHER PARCEL</span>
              <div>
                {parcels.map((item, index) => (
                  <button
                    key={item.id}
                    className={selectedParcel === index ? "active" : ""}
                    onClick={() => setSelectedParcel(index)}
                  >
                    {item.id.replace("GATA-", "")}
                  </button>
                ))}
              </div>
            </div>

            <Link href="/parcel-intelligence" className="v2-panel-link">
              Open parcel intelligence <ArrowUpRight size={16} />
            </Link>
          </aside>
        </div>

        <p className="v2-map-disclaimer">
          Illustrative interface using synthetic parcel data. Boundaries
          are not official cadastral boundaries and must not be used
          for ownership or legal decisions.
        </p>
      </section>

      {/* DOCUMENT INTELLIGENCE */}
      <section className="v2-intelligence" id="intelligence">
        <div className="section-wrap">
          <div className="v2-section-heading">
            <div>
              <span className="v2-kicker">02 — DOCUMENT INTELLIGENCE</span>
              <h2>
                Different records.
                <br />
                <em>One connected view.</em>
              </h2>
            </div>
            <p>
              See how information from different documents can be
              extracted into structured fields for easier review.
            </p>
          </div>

          <div className="v2-document-layout">
            <div className="v2-document-preview">
              <div className="v2-document-topbar">
                <span>
                  <FileText size={17} /> DOCUMENT PREVIEW
                </span>
                <span className="v2-demo-label">SYNTHETIC SAMPLE</span>
              </div>

              <div className="v2-paper">
                <div className="v2-paper-emblem">
                  <Map size={25} />
                </div>
                <span className="v2-paper-caption">
                  REVENUE DEPARTMENT · UTTAR PRADESH
                </span>
                <h3>{document.name}</h3>
                <p>{document.subtitle}</p>
                <div className="v2-paper-rule" />

                <div className="v2-paper-meta">
                  <span>Reference number</span>
                  <strong>{document.ref}</strong>
                </div>

                <div className="v2-paper-fields">
                  {document.fields.map(([label, value]) => (
                    <div key={label}>
                      <span>{label}</span>
                      <strong>{value}</strong>
                    </div>
                  ))}
                </div>

                <div className="v2-paper-footer">
                  <span>ILLUSTRATIVE DOCUMENT</span>
                  <span>NOT AN OFFICIAL RECORD</span>
                </div>
              </div>
            </div>

            <div className="v2-extraction-panel">
              <span className="v2-kicker">STRUCTURED EXTRACTION</span>
              <h3>
                Important details,
                <br />
                made easier to review.
              </h3>
              <p>
                Switch between document types to inspect the sample
                fields that an extraction workflow could identify.
              </p>

              <div className="v2-document-tabs">
                {documents.map((item, index) => (
                  <button
                    key={item.name}
                    className={activeDocument === index ? "active" : ""}
                    onClick={() => setActiveDocument(index)}
                  >
                    {item.name}
                  </button>
                ))}
              </div>

              <div className="v2-extracted-list">
                {document.fields.map(([label, value], index) => (
                  <div className="v2-extracted-field" key={label}>
                    <span className="v2-field-check">
                      <Check size={14} />
                    </span>
                    <div>
                      <span>{label}</span>
                      <strong>{value}</strong>
                    </div>
                    <span className="v2-field-index">
                      0{index + 1}
                    </span>
                  </div>
                ))}
              </div>

              <div className="v2-extraction-note">
                <Sparkles size={17} />
                <span>
                  Extracted values should be checked against their
                  original document source before acceptance.
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* RECORD COMPARISON */}
      <section className="v2-comparison section-wrap">
        <div className="v2-section-heading">
          <div>
            <span className="v2-kicker">03 — RECORD COMPARISON</span>
            <h2>
              Find what matches.
              <br />
              <em>Spot what needs review.</em>
            </h2>
          </div>
          <p>
            Compare sample values across Khatauni, Khasra and registry
            records. Differences are surfaced for human review.
          </p>
        </div>

        <div className="v2-comparison-card">
          <div className="v2-comparison-header">
            <div>
              <span className="v2-kicker">SAMPLE CASE · DL-DEMO-001</span>
              <h3>Record consistency check</h3>
            </div>
            <span className="v2-review-badge">
              <ScanSearch size={15} /> REVIEW PREVIEW
            </span>
          </div>

          <div className="v2-comparison-table-wrap">
            <table className="v2-comparison-table">
              <thead>
                <tr>
                  <th>FIELD</th>
                  <th>KHATAUNI</th>
                  <th>KHASRA</th>
                  <th>REGISTRY</th>
                  <th>RESULT</th>
                </tr>
              </thead>
              <tbody>
                {comparisons.map((item) => (
                  <tr key={item.label}>
                    <td>{item.label}</td>
                    {item.values.map((value, index) => (
                      <td key={index}>{value}</td>
                    ))}
                    <td>
                      <span
                        className={`v2-result ${item.result === "Review" ? "needs-review" : ""}`}
                      >
                        {item.result === "Match" ? (
                          <Check size={13} />
                        ) : (
                          <ScanSearch size={13} />
                        )}
                        {item.result}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="v2-comparison-footer">
            <div>
              <span className="v2-match-dot" /> 3 fields match
              <span className="v2-review-dot" /> 1 field needs review
            </div>
            <p>
              Illustrative comparison only — not a legal finding.
            </p>
          </div>
        </div>
      </section>

      {/* WORKFLOW */}
      <section className="v2-workflow" id="workflow">
        <div className="section-wrap">
          <div className="v2-workflow-heading">
            <span className="v2-kicker">04 — THE WORKFLOW</span>
            <h2>
              From document to
              <br />
              <em>evidence-led review.</em>
            </h2>
          </div>

          <div className="v2-workflow-steps">
            <div>
              <span className="v2-step-number">01</span>
              <FileText size={24} />
              <h3>Upload</h3>
              <p>
                Bring Khatauni, Khasra, registry and mutation documents
                into a case.
              </p>
            </div>
            <div>
              <span className="v2-step-number">02</span>
              <Sparkles size={24} />
              <h3>Extract</h3>
              <p>
                Identify candidate fields and retain references to
                their source evidence.
              </p>
            </div>
            <div>
              <span className="v2-step-number">03</span>
              <Layers3 size={24} />
              <h3>Compare</h3>
              <p>
                Run structured checks to identify matching and
                differing values.
              </p>
            </div>
            <div>
              <span className="v2-step-number">04</span>
              <ShieldCheck size={24} />
              <h3>Review</h3>
              <p>
                Let a human reviewer assess findings and maintain a
                traceable history.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="v2-final-cta">
        <div className="v2-final-decoration">
          <Map size={170} />
        </div>
        <span className="v2-kicker">
          YOUR LAND. YOUR RECORDS. MORE CLARITY.
        </span>
        <h2>
          Start with the records
          <br />
          <em>you already have.</em>
        </h2>
        <p>
          Create a case, bring your documents together and begin
          reviewing the information in one place.
        </p>
        <Link href="/create-case" className="v2-button-primary">
          Create your first case <ArrowUpRight size={18} />
        </Link>
      </section>

      <footer className="v2-footer">
        <Link href="/" className="v2-brand">
          <span className="v2-brand-mark">
            <Map size={21} />
          </span>
          <span>
            <strong>DharaniLens</strong>
            <small>LAND RECORD INTELLIGENCE</small>
          </span>
        </Link>
        <p>Bringing clarity and intelligence to land records.</p>
        <span>© 2026 DharaniLens · Uttar Pradesh, India</span>
      </footer>

      <nav className="v2-dock" aria-label="Quick navigation">
        <Link href="/" className="active" aria-label="Home">
          <Map size={19} />
        </Link>
        <Link href="/dashboard" aria-label="Dashboard">
          <Layers3 size={19} />
        </Link>
        <Link href="/create-case" aria-label="Create case">
          <FileText size={19} />
        </Link>
        <Link href="/verification" aria-label="Verification">
          <ShieldCheck size={19} />
        </Link>
        <Link href="/parcel-intelligence" aria-label="Parcel intelligence">
          <ArrowUpRight size={19} />
        </Link>
      </nav>
    </main>
  );
}
