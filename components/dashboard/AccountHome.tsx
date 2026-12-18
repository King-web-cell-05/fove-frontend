"use client";

import { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Map, Navigation, Plus } from "lucide-react";
import TripFields from "@/components/map/TripFields";
import InstallStrip from "@/components/install/InstallStrip";
import ReportList from "@/components/reports/ReportList";
import { firstName, getCurrentUser, rememberedName } from "@/lib/auth";
import { getReportCounts } from "@/lib/reports";
import { tripToHash, type TripEnds } from "@/lib/trips";
import { useLoad } from "@/lib/useLoad";
import AppShell from "./AppShell";
import LatestHazards from "./LatestHazards";
import NearYou from "./NearYou";
import LoadingScreen from "@/components/LoadingScreen";
import { ErrorNotice } from "./Notices";

const noSubscribe = () => () => {};

// The API decides who is signed in. This page only reacts to its answer.
// Someone who was here before sees the page at once, and each part loads by itself.
export default function AccountHome() {
  const { data: user, error, retry } = useLoad(getCurrentUser);
  const remembered = useSyncExternalStore(noSubscribe, rememberedName, () => null);
  const name = user ? firstName(user) : remembered;

  return (
    <AppShell>
      {error && <ErrorNotice message={error.message} onRetry={retry} />}
      {!name && !error && <LoadingScreen label="Loading your account" />}

      {name && (user || !error) && (
        <>
          <Welcome name={name} />
          <InstallStrip />
          <Counts />
          <div className="mt-12 grid items-start gap-x-14 gap-y-12 lg:grid-cols-[minmax(0,1fr)_380px]">
            <ReportList />
            <div className="space-y-12">
              <NearYou />
              <LatestHazards />
            </div>
          </div>
        </>
      )}
    </AppShell>
  );
}

function greeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  return hour < 17 ? "Good afternoon" : "Good evening";
}

function Welcome({ name }: { name: string }) {
  const router = useRouter();
  const [ends, setEnds] = useState<TripEnds>({ from: null, to: null, version: 0 });
  const { from, to } = ends;

  return (
    <section className="rounded-2xl bg-night px-5 py-8 text-white sm:px-9 sm:py-10">
      <h1 className="break-words text-[clamp(1.9rem,4vw,2.9rem)]">
        {greeting()},{" "}
        <span className="accent-serif text-lime">{name}.</span>
      </h1>
      <p className="mt-3 max-w-[520px] text-[16px] text-[#c3d2c7]">
        Plan your trip. See the time, roads, hazards and weather before you leave.
      </p>
      <div className="mt-7 max-w-[560px]">
        <TripFields
          ends={ends}
          onChange={setEnds}
          onPickStart={() => router.push(`/map${tripToHash(ends, true)}`)}
          dark
        />
        <div className="mt-4 grid grid-cols-2 gap-3 sm:flex">
          <button
            type="button"
            disabled={!from || !to}
            onClick={() => router.push(`/map${tripToHash(ends)}`)}
            className="btn btn-lime col-span-2 gap-2 px-5"
          >
            <Navigation size={17} aria-hidden="true" />
            Plan trip
          </button>
          <Link
            href="/map"
            className="btn gap-2 border-white/30 px-3 text-white hover:border-white sm:px-5"
          >
            <Map size={17} aria-hidden="true" />
            Open map
          </Link>
          <Link
            href="/reports/new"
            className="btn gap-2 border-white/30 px-3 text-white hover:border-white sm:px-5"
          >
            <Plus size={17} className="shrink-0" aria-hidden="true" />
            Report hazard
          </Link>
        </div>
      </div>
    </section>
  );
}

function Counts() {
  const { data: counts, error, retry } = useLoad(getReportCounts);
  if (error) {
    return (
      <div className="mt-8">
        <ErrorNotice message={error.message} onRetry={retry} />
      </div>
    );
  }

  const items = [
    ["Your reports", counts?.total],
    ["Waiting for review", counts?.waiting],
    ["Verified", counts?.verified],
    ["Resolved", counts?.resolved],
    // Most people never need this one
    ...(counts?.rejected ? [["Not accepted", counts.rejected] as const] : []),
  ] as const;

  return (
    <dl className="mt-8 grid grid-cols-2 gap-x-8 gap-y-6 border-b border-line pb-8 sm:flex sm:justify-between">
      {items.map(([label, value]) => (
        <div key={label} className="flex flex-col-reverse">
          <dt className="text-[14px] text-muted">{label}</dt>
          <dd className="text-[34px] font-semibold leading-tight tracking-[-0.04em]">
            {value ?? <span className="text-line">–</span>}
          </dd>
        </div>
      ))}
    </dl>
  );
}
