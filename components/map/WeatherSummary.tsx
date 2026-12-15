"use client";

import { useCallback } from "react";
import {
  Cloud,
  CloudDrizzle,
  CloudFog,
  CloudLightning,
  CloudRain,
  CloudRainWind,
  CloudSnow,
  Info,
  Moon,
  Sun,
  TriangleAlert,
  type LucideIcon,
} from "lucide-react";
import { Loading } from "@/components/dashboard/Notices";
import type { Position } from "@/components/reports/HazardMap";
import { getWeather, type Condition, type Weather } from "@/lib/map";
import { useLoad } from "@/lib/useLoad";

const CONDITIONS: Record<Condition, { label: string; Icon: LucideIcon }> = {
  Clear: { label: "Clear", Icon: Sun },
  Cloudy: { label: "Cloudy", Icon: Cloud },
  Fog: { label: "Fog", Icon: CloudFog },
  Drizzle: { label: "Drizzle", Icon: CloudDrizzle },
  Rain: { label: "Rain", Icon: CloudRain },
  HeavyRain: { label: "Heavy rain", Icon: CloudRainWind },
  Thunderstorm: { label: "Thunderstorm", Icon: CloudLightning },
  Snow: { label: "Snow", Icon: CloudSnow },
};

// Nigeria has one time zone, wherever the visitor's own clock is set
const format = (options: Intl.DateTimeFormatOptions) => {
  const formatter = new Intl.DateTimeFormat("en-NG", {
    timeZone: "Africa/Lagos",
    ...options,
  });
  return (iso: string) => formatter.format(new Date(iso));
};
const time = format({ hour: "numeric", minute: "2-digit" });
const weekday = format({ weekday: "short" });
const hourOfDay = format({ hour: "numeric", hourCycle: "h23" });

/** Nigeria is close to the equator, so night falls around 7 all year. */
const isNight = (iso: string) => Number(hourOfDay(iso)) < 6 || Number(hourOfDay(iso)) >= 19;

const COMPASS = ["north", "north-east", "east", "south-east", "south", "south-west", "west", "north-west"];
const windFrom = (degrees: number) => COMPASS[Math.round(degrees / 45) % 8];

export function useWeather({ latitude, longitude }: Position) {
  const load = useCallback(
    () => getWeather(latitude, longitude),
    [latitude, longitude]
  );
  return useLoad(load);
}

/** Shows loading and errors once, so the parts below only deal with data. */
export function WeatherGate({
  weather: { data, error, retry },
  children,
}: {
  weather: ReturnType<typeof useWeather>;
  children: (weather: Weather) => React.ReactNode;
}) {
  if (error) {
    return (
      <p role="alert" className="text-[14px] text-body">
        {error.message}{" "}
        <button
          type="button"
          onClick={retry}
          className="font-semibold text-brand underline underline-offset-4"
        >
          Try again
        </button>
      </p>
    );
  }
  return data ? children(data) : <Loading label="Loading the weather…" />;
}

const ADVICE = {
  Danger: { title: "Dangerous driving weather", style: "bg-[#fdecea] text-[#9d3023]" },
  Care: { title: "Drive with extra care", style: "bg-[#fdf3e1] text-[#7d4c08]" },
  NoWarning: { title: "No weather warning right now", style: "bg-mist text-body" },
} as const;

/** Advice from fixed rules about the weather. It knows nothing about the road. */
export function DrivingAdvice({ driving }: { driving: Weather["driving"] }) {
  const { title, style } = ADVICE[driving.level];
  const Icon = driving.level === "NoWarning" ? Info : TriangleAlert;
  return (
    <div className={`flex items-start gap-3 rounded-xl px-4 py-3 text-[14px] ${style}`}>
      <Icon size={18} className="mt-0.5 shrink-0" aria-hidden="true" />
      <div>
        <p className="font-semibold">{title}</p>
        {driving.reasons.map((reason) => (
          <p key={reason} className="mt-0.5 leading-snug">
            {reason}
          </p>
        ))}
      </div>
    </div>
  );
}

export function WeatherNow({ weather }: { weather: Weather }) {
  const now = CONDITIONS[weather.condition];
  const Icon = weather.condition === "Clear" && !weather.isDay ? Moon : now.Icon;
  return (
    <div className="flex items-center gap-3.5">
      <Icon size={36} strokeWidth={1.7} aria-hidden="true" className="text-brand" />
      <p className="text-[30px] font-semibold leading-none tracking-[-0.03em]">
        {Math.round(weather.temperatureC)}°C
      </p>
      <p className="text-[14px] leading-snug text-body">
        {now.label}
        <br />
        Feels like {Math.round(weather.feelsLikeC)}°C
      </p>
    </div>
  );
}

export function WeatherDetails({ weather }: { weather: Weather }) {
  const today = weather.days[0];
  const facts: [string, string][] = [
    ["Rain now", `${weather.rainMm} mm`],
    ["Humidity", `${weather.humidity}%`],
    ["Wind", `${Math.round(weather.windKmh)} km/h`],
    ["Gusts", `${Math.round(weather.gustsKmh)} km/h`],
    ["Wind from", windFrom(weather.windFromDegrees)],
    ["Cloud", `${weather.cloudCover}%`],
  ];
  if (weather.visibilityKm !== null) {
    facts.push(["Visibility", `${weather.visibilityKm.toFixed(1)} km`]);
  }
  if (weather.uvIndex !== null) facts.push(["UV index", weather.uvIndex.toFixed(0)]);
  if (today) {
    facts.push(["Sunrise", time(today.sunrise)], ["Sunset", time(today.sunset)]);
  }

  return (
    <div className="space-y-5">
      <WeatherNow weather={weather} />

      <dl className="grid grid-cols-2 gap-x-6 gap-y-1.5 text-[14px]">
        {facts.map(([label, value]) => (
          <div key={label} className="flex justify-between gap-2">
            <dt className="text-muted">{label}</dt>
            <dd className="text-right font-semibold">{value}</dd>
          </div>
        ))}
      </dl>

      <section aria-labelledby="hours-heading">
        <h3 id="hours-heading" className="text-[15px]">
          Next 12 hours
        </h3>
        <ol
          tabIndex={0}
          aria-labelledby="hours-heading"
          className="-mx-5 mt-2 flex gap-1 overflow-x-auto px-5 pb-2 [scrollbar-width:thin]"
        >
          {weather.hours.map((hour) => {
            const { label, Icon: DayIcon } = CONDITIONS[hour.condition];
            const Icon = hour.condition === "Clear" && isNight(hour.time) ? Moon : DayIcon;
            return (
              <li
                key={hour.time}
                className="relative w-[58px] shrink-0 text-center text-[13px] leading-snug"
              >
                <span className="block text-muted">{time(hour.time)}</span>
                <Icon size={19} aria-hidden="true" className="mx-auto my-1.5 text-brand" />
                <span className="sr-only">{label}, </span>
                <span className="block font-semibold">{Math.round(hour.temperatureC)}°</span>
                {hour.rainChance !== null && (
                  <span className="block text-[#2f62a8]">
                    {hour.rainChance}%<span className="sr-only"> chance of rain</span>
                  </span>
                )}
              </li>
            );
          })}
        </ol>
      </section>

      <section aria-labelledby="days-heading">
        <h3 id="days-heading" className="text-[15px]">
          Next 5 days
        </h3>
        <ol className="mt-2 divide-y divide-line">
          {weather.days.map((day, index) => {
            const { label, Icon } = CONDITIONS[day.condition];
            return (
              <li key={day.date} className="relative flex items-center gap-3 py-2 text-[14px]">
                <span className="w-12 font-semibold">
                  {index === 0 ? "Today" : weekday(day.date)}
                </span>
                <Icon size={18} aria-hidden="true" className="shrink-0 text-brand" />
                <span className="min-w-0 flex-1 truncate text-body">
                  {label}
                  {day.rainMm > 0 && `, ${day.rainMm} mm`}
                </span>
                {day.rainChance !== null && (
                  <span className="text-[#2f62a8]">
                    {day.rainChance}%<span className="sr-only"> chance of rain</span>
                  </span>
                )}
                <span className="w-[62px] text-right">
                  <span className="font-semibold">{Math.round(day.highC)}°</span>{" "}
                  <span className="text-muted">{Math.round(day.lowC)}°</span>
                </span>
              </li>
            );
          })}
        </ol>
      </section>

      <WeatherCredit weather={weather} />
    </div>
  );
}

export function WeatherCredit({ weather }: { weather: Weather }) {
  return (
    <p className="text-[12px] text-muted">
      Updated {time(weather.updatedAt)}, for the area within about 10 km.{" "}
      <a
        href="https://open-meteo.com/"
        target="_blank"
        rel="noreferrer"
        className="underline underline-offset-2"
      >
        Weather data by Open-Meteo.com
      </a>
    </p>
  );
}
