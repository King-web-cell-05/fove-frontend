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
  Moon,
  Sun,
  type LucideIcon,
} from "lucide-react";
import { Loading } from "@/components/dashboard/Notices";
import { getWeather, type Condition } from "@/lib/map";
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

/** Nigeria is close to the equator, so night falls around 7 all year. */
const isNight = (iso: string) => {
  const hour = new Date(iso).getHours();
  return hour < 6 || hour >= 19;
};

const time = (iso: string) =>
  new Intl.DateTimeFormat("en-NG", { hour: "numeric", minute: "2-digit" }).format(
    new Date(iso)
  );

type Props = { latitude: number; longitude: number };

export default function WeatherSummary({ latitude, longitude }: Props) {
  const load = useCallback(
    () => getWeather(latitude, longitude),
    [latitude, longitude]
  );
  const { data: weather, error, retry } = useLoad(load);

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
  if (!weather) return <Loading label="Loading the weather…" />;

  const now = CONDITIONS[weather.condition];
  const NowIcon = weather.condition === "Clear" && !weather.isDay ? Moon : now.Icon;
  // Every third hour is enough to see what is coming
  const ahead = weather.hours.filter((_, index) => index % 3 === 2).slice(0, 4);

  const facts = [
    ["Rain now", `${weather.rainMm} mm`],
    ["Wind", `${Math.round(weather.windKmh)} km/h`],
    ["Gusts", `${Math.round(weather.gustsKmh)} km/h`],
  ];
  if (weather.visibilityKm !== null) {
    facts.push(["Visibility", `${weather.visibilityKm.toFixed(1)} km`]);
  }

  return (
    <div>
      <div className="flex items-center gap-3.5">
        <NowIcon size={34} strokeWidth={1.7} aria-hidden="true" className="text-brand" />
        <p className="text-[26px] font-semibold leading-none tracking-[-0.03em]">
          {Math.round(weather.temperatureC)}°C
        </p>
        <p className="text-[14px] leading-snug text-body">
          {now.label}
          <br />
          Feels like {Math.round(weather.feelsLikeC)}°C
        </p>
      </div>

      <dl className="mt-4 grid grid-cols-2 gap-x-6 gap-y-1.5 text-[14px]">
        {facts.map(([label, value]) => (
          <div key={label} className="flex justify-between gap-2">
            <dt className="text-muted">{label}</dt>
            <dd className="font-semibold">{value}</dd>
          </div>
        ))}
      </dl>

      {ahead.length > 0 && (
        <ol aria-label="Next hours" className="mt-4 grid grid-cols-4 gap-2 border-t border-line pt-4">
          {ahead.map((hour) => {
            const { label, Icon: DayIcon } = CONDITIONS[hour.condition];
            const Icon =
              hour.condition === "Clear" && isNight(hour.time) ? Moon : DayIcon;
            return (
              <li key={hour.time} className="text-center text-[13px] leading-snug">
                <span className="block text-muted">{time(hour.time)}</span>
                <Icon size={19} aria-hidden="true" className="mx-auto my-1.5 text-brand" />
                <span className="sr-only">{label}, </span>
                <span className="block font-semibold">{Math.round(hour.temperatureC)}°</span>
                {hour.rainChance !== null && (
                  <span className="block text-muted">{hour.rainChance}% rain</span>
                )}
              </li>
            );
          })}
        </ol>
      )}

      <p className="mt-4 text-[12px] text-muted">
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
    </div>
  );
}
