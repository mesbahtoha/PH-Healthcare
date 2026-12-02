"use client";

import { useAvailableDoctorsToday } from "@/hooks";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { getApiErrorMessage } from "@/lib/apiClient";
import { formatMoney } from "@/utils";
import { ArrowRight, Clock } from "lucide-react";
import Link from "next/link";

function initials(name: string) {
  return name
    .split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

export default function HomeDoctors() {
  const { data, isLoading, isError, error } = useAvailableDoctorsToday({
    page: 1,
    limit: 6,
  });
  const doctors = (data as { data?: { data?: unknown[] } })?.data?.data ?? [];

  return (
    <section className="bg-white">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:py-24">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl">
            <p className="text-sm font-bold tracking-wide text-indigo-600 uppercase">
              Available today
            </p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              Doctors with open slots right now
            </h2>
            <p className="mt-3 text-base leading-relaxed text-slate-500">
              Schedules close when they start or fill up — log in to book
              before they&apos;re gone.
            </p>
          </div>
          <Button
            variant="outline"
            className="rounded-full border-slate-200 bg-white transition-all duration-200 hover:-translate-y-0.5 hover:bg-slate-50"
            render={<Link href="/doctors" />}
            nativeButton={false}
          >
            View all doctors
            <ArrowRight className="transition-transform group-hover:translate-x-1" />
          </Button>
        </div>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {isLoading &&
            Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-48 w-full rounded-xl" />
            ))}
          {!isLoading && isError && (
            <div className="col-span-full rounded-xl border border-dashed border-red-200 bg-red-50 p-10 text-center">
              <p className="font-semibold text-slate-900">
                Could not load doctors
              </p>
              <p className="mt-1 text-sm text-slate-500">
                {getApiErrorMessage(
                  error,
                  "The API is unreachable. Check NEXT_PUBLIC_API_BASE_URL and make sure the backend is running.",
                )}
              </p>
            </div>
          )}
          {!isLoading && !isError && doctors.length === 0 && (
            <div className="col-span-full rounded-xl border border-dashed border-slate-200 bg-slate-50 p-10 text-center">
              <p className="font-semibold text-slate-900">
                No doctors available right now
              </p>
              <p className="mt-1 text-sm text-slate-500">
                Schedules open and close throughout the day — please check
                back later.
              </p>
            </div>
          )}
          {!isLoading &&
            (doctors as Record<string, unknown>[]).map((d) => {
              const schedules = (d.schedules as unknown[] | undefined) ?? [];
              return (
                <article
                  key={d.id as string}
                  className="group flex flex-col rounded-xl border border-slate-100 bg-white p-6 shadow-soft transition-all duration-200 hover:-translate-y-1 hover:shadow-lift"
                >
                  <div className="flex items-center gap-4">
                    <span
                      aria-hidden="true"
                      className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-gradient-brand text-sm font-extrabold text-white"
                    >
                      {initials(String(d.name ?? "?"))}
                    </span>
                    <div>
                      <h3 className="text-base font-semibold text-slate-900">
                        {d.name as string}
                      </h3>
                      <p className="text-sm text-slate-500">
                        {d.specialization as string}
                      </p>
                    </div>
                  </div>
                  <div className="mt-4 flex items-center gap-2 text-sm text-slate-500">
                    <Clock aria-hidden="true" className="h-4 w-4 text-indigo-600" />
                    {schedules.length > 0
                      ? `${schedules.length} bookable schedule${schedules.length > 1 ? "s" : ""} today`
                      : "Open slots today"}
                    <span aria-hidden="true" className="text-slate-200">·</span>
                    <span className="font-semibold text-slate-900">
                      {formatMoney(d.consultationFee as number | string)}
                    </span>
                  </div>
                  <Button
                    size="sm"
                    className="mt-5 w-full rounded-lg bg-gradient-brand text-white shadow-cta transition-all duration-200 hover:-translate-y-0.5"
                    render={<Link href={`/doctors/${d.id}`} />}
                    nativeButton={false}
                  >
                    View & book
                    <ArrowRight className="transition-transform group-hover:translate-x-1" />
                  </Button>
                </article>
              );
            })}
        </div>
      </div>
    </section>
  );
}
