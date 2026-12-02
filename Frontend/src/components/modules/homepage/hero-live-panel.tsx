"use client";

import { useAvailableDoctorsToday } from "@/hooks";
import { Skeleton } from "@/components/ui/skeleton";
import { FEATURES } from "@/lib/features";
import { formatMoney } from "@/utils";
import { ArrowRight, ShieldCheck, Star, Wallet } from "lucide-react";
import Link from "next/link";

function initials(name: string) {
  return name
    .split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

const avatarTints = [
  "bg-gradient-brand",
  "bg-gradient-to-br from-emerald-500 to-teal-600",
  "bg-gradient-to-br from-amber-500 to-orange-600",
  "bg-gradient-to-br from-sky-500 to-indigo-600",
];

export default function HeroLivePanel() {
  const { data, isLoading } = useAvailableDoctorsToday({ page: 1, limit: 3 });
  const doctors =
    (data as { data?: Record<string, unknown>[] })?.data ?? [];

  return (
    <div>
      <div className="relative">
      {/* Backdrop layer for depth */}
      <div
        aria-hidden="true"
        className="absolute inset-x-6 top-6 bottom-0 rounded-xl bg-gradient-to-br from-indigo-100 to-violet-100"
      />

      {/* Main live panel */}
      <div className="relative rounded-xl border border-slate-100 bg-white p-6 shadow-lift">
        <div className="flex items-center justify-between">
          <p className="flex items-center gap-2 text-sm font-bold text-slate-900">
            <span className="relative flex h-2.5 w-2.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75 motion-reduce:animate-none" />
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-500" />
            </span>
            Live · slots open today
          </p>
          <Link
            href="/doctors"
            className="group flex items-center gap-1 text-sm font-semibold text-indigo-600 hover:text-indigo-700"
          >
            View all
            <ArrowRight
              aria-hidden="true"
              className="h-4 w-4 transition-transform group-hover:translate-x-1"
            />
          </Link>
        </div>

        <div className="mt-4 flex flex-col gap-3">
          {isLoading &&
            Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="h-16 w-full rounded-lg" />
            ))}
          {!isLoading && doctors.length === 0 && (
            <p className="rounded-lg bg-slate-50 p-4 text-center text-sm text-slate-500">
              Today&apos;s slots are filling up — check the full directory.
            </p>
          )}
          {!isLoading &&
            doctors.map((d, i) => (
              <Link
                key={d.id as string}
                href={`/doctors/${d.id}`}
                className="group flex items-center gap-3 rounded-lg border border-slate-100 p-3 transition-all duration-200 hover:-translate-y-0.5 hover:border-indigo-100 hover:shadow-soft"
              >
                <span
                  aria-hidden="true"
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-xs font-extrabold text-white ${avatarTints[i % avatarTints.length]}`}
                >
                  {initials(String(d.name ?? "?"))}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-semibold text-slate-900">
                    {d.name as string}
                  </span>
                  <span className="block truncate text-xs text-slate-500">
                    {d.specialization as string} ·{" "}
                    {formatMoney(d.consultationFee as number | string)}
                  </span>
                </span>
                <span className="shrink-0 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-700">
                  Open today
                </span>
              </Link>
            ))}
        </div>

        {FEATURES.payments ? (
          <div className="mt-4 flex items-center gap-2 rounded-lg bg-indigo-50/70 p-3 text-sm">
            <Wallet aria-hidden="true" className="h-4 w-4 shrink-0 text-indigo-600" />
            <p className="text-slate-600">
              <span className="font-semibold text-slate-900">bKash checkout</span>{" "}
              with 1-hour refund protection
            </p>
          </div>
        ) : (
          <div className="mt-4 flex items-center gap-2 rounded-lg bg-emerald-50/70 p-3 text-sm">
            <ShieldCheck aria-hidden="true" className="h-4 w-4 shrink-0 text-emerald-600" />
            <p className="text-slate-600">
              <span className="font-semibold text-slate-900">Instant booking</span>{" "}
              — your slot is confirmed immediately.
            </p>
          </div>
        )}
      </div>

      {/* Floating verified badge */}
      <div className="absolute -top-5 -right-2 flex items-center gap-2 rounded-xl border border-slate-100 bg-white px-3 py-2 shadow-soft sm:-right-4">
        <ShieldCheck aria-hidden="true" className="h-4 w-4 text-indigo-600" />
        <span className="text-xs font-semibold text-slate-700">
          Admin-verified doctors
        </span>
      </div>
      </div>

      {/* Rating card — outside the gradient wrapper, so no blue shade behind it */}
      <div className="relative mt-5 ml-2 w-fit rounded-xl border border-slate-100 bg-white px-4 py-3 shadow-soft sm:ml-6">
        <div className="flex items-center">
          {["AR", "MK", "TN"].map((t, i) => (
            <span
              key={t}
              aria-hidden="true"
              className={`flex h-8 w-8 items-center justify-center rounded-full text-[10px] font-extrabold text-white ring-2 ring-white ${avatarTints[(i + 1) % avatarTints.length]} ${i > 0 ? "-ml-2.5" : ""}`}
            >
              {t}
            </span>
          ))}
          <span className="ml-2 flex items-center gap-1 text-sm font-bold text-slate-900">
            4.9
            <Star aria-hidden="true" className="h-4 w-4 fill-amber-400 text-amber-400" />
          </span>
        </div>
        <p className="mt-1 text-xs font-medium text-slate-500">
          Loved by patients across the country
        </p>
      </div>
    </div>
  );
}
