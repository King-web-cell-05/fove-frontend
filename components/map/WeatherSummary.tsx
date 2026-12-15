"use client";

import { useCallback, useId } from "react";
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

export const CONDITIONS: Record<Condition, { label: string; Icon: LucideIcon }> = {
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
export const weekday = format({ weekday: "short" });
export const dayAndTime = (iso: string) =>
  weekday(iso) === weekday(new Date().toISOString())
    ? time(iso)
    : `${weekday(iso)} ${time(iso)}`;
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

export const ADVICE_STYLES = {
  Danger: "bg-[#fdecea] text-[#9d3023]",
  Care: "bg-[#fdf3e1] text-[#7d4c08]",
  NoWarning: "bg-mist text-body",
} as const;

const ADVICE_TITLES = {
  Danger: "Dangerous driving weather",
  Care: "Drive with extra care",
  NoWarning: "No weather warning right now",
} as const;

/** Advice from fixed rules about the weather. It knows nothing about the road. */
export function DrivingAdvice({ driving }: { driving: Weather["driving"] }) {
  const Icon = driving.level === "NoWarning" ? Info : TriangleAlert;
  return (
    <div className={`flex items-start gap-3 rounded-xl px-4 py-3 text-[14px] ${ADVICE_STYLES[driving.level]}`}>
      <Icon size={18} className="mt-0.5 shrink-0" aria-hidden="true" />
      <div>
        <p className="font-semibold">{ADVICE_TITLES[driving.level]}</p>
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

type Hour = Weather["hours"][number];

/** The hour with the highest value, or null when that value is not worth a mention. */
function peak(hours: Hour[], value: (hour: Hour) => number, least: number) {
  const top = hours.reduce<Hour | null>(
    (best, hour) => (!best || value(hour) > value(best) ? hour : best),
    null
  );
  return top && value(top) >= least ? top : null;
}

/** What to expect in the coming hours, in plain sentences. */
function Outlook({ hours }: { hours: Hour[] }) {
  if (hours.length === 0) return null;
  const rain = hours.reduce((sum, hour) => sum + hour.rainMm, 0);
  const wettest = peak(hours, (hour) => hour.rainMm, 0.1);
  const likeliest = peak(hours, (hour) => hour.rainChance ?? 0, 20);
  const windiest = peak(hours, (hour) => hour.gustsKmh, 0);
  const hottest = peak(hours, (hour) => hour.feelsLikeC, 0);
  const dimmest = peak(hours, (hour) => -(hour.visibilityKm ?? 100), -4);

  const lines = [
    wettest
      ? `About ${rain.toFixed(1)} mm of rain, heaviest around ${dayAndTime(wettest.time)}.`
      : likeliest
        ? `Little rain expected, but a ${likeliest.rainChance}% chance around ${dayAndTime(likeliest.time)}.`
        : "No rain expected.",
    hottest &&
      `Hottest around ${dayAndTime(hottest.time)}, when it feels like ${Math.round(hottest.feelsLikeC)}°C.`,
    windiest &&
      `Strongest gusts of ${Math.round(windiest.gustsKmh)} km/h around ${dayAndTime(windiest.time)}.`,
    dimmest &&
      `Hardest to see around ${dayAndTime(dimmest.time)}, only ${dimmest.visibilityKm?.toFixed(1)} km ahead.`,
  ].filter(Boolean);

  return (
    <section>
      <h3 className="text-[15px]">What to expect in the next {hours.length} hours</h3>
      <ul className="mt-2 space-y-1 text-[14px] text-body">
        {lines.map((line) => (
          <li key={line as string}>{line}</li>
        ))}
      </ul>
    </section>
  );
}

export function WeatherDetails({ weather }: { weather: Weather }) {
  const id = useId();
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

      <Outlook hours={weather.hours} />

      <section aria-labelledby={`${id}-hours`}>
        <h3 id={`${id}-hours`} className="text-[15px]">
          Hour by hour
        </h3>
        <ol
          tabIndex={0}
          aria-labelledby={`${id}-hours`}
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
                <span className="block text-[12px] text-muted">
                  {hour.rainMm.toFixed(1)} mm<span className="sr-only"> of rain</span>
                </span>
                <span className="block text-[12px] text-muted">
                  <span className="sr-only">Wind gusts </span>
                  {Math.round(hour.gustsKmh)} km/h
                </span>
              </li>
            );
          })}
        </ol>
        <p className="text-[12px] text-muted">
          Temperature, chance of rain, amount of rain and wind gusts.
        </p>
      </section>

      <section aria-labelledby={`${id}-days`}>
        <h3 id={`${id}-days`} className="text-[15px]">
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
                <span className="min-w-0 flex-1 text-body">
                  {label}
                  <span className="block text-[12px] text-muted">
                    {day.rainMm > 0 && `${day.rainMm} mm, `}gusts {Math.round(day.gustsKmh)} km/h
                  </span>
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
