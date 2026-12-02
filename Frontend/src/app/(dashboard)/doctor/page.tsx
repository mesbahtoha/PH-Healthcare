"use client";

import { PageHeader } from "@/components/shared/page-header";
import { StatCard } from "@/components/shared/stat-card";
import { Skeleton } from "@/components/ui/skeleton";
import { useDoctorAnalytics } from "@/hooks";
import { FEATURES } from "@/lib/features";
import { formatMoney } from "@/utils";
import { CalendarCheck, CalendarClock, CheckCircle, Wallet } from "lucide-react";

export default function DoctorDashboardPage() {
  const { data, isLoading } = useDoctorAnalytics();
  const a = (data as { data?: Record<string, number> })?.data;

  return (
    <div className="flex flex-col gap-6 p-4 md:p-6">
      <PageHeader title="Doctor dashboard" description="Schedules, consultations and earnings." />
      {isLoading && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-28 w-full" />
          ))}
        </div>
      )}
      {a && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard title="Total schedules" value={a.totalSchedules} icon={CalendarClock} />
          <StatCard title="Published" value={a.publishedSchedules} icon={CalendarCheck} />
          <StatCard title="Total appointments" value={a.totalAppointments} icon={CalendarCheck} />
          <StatCard title="Upcoming" value={a.upcomingAppointments} icon={CalendarClock} />
          <StatCard title="Ongoing" value={a.ongoingAppointments} icon={CalendarCheck} />
          <StatCard title="Completed" value={a.completedAppointments} icon={CheckCircle} />
          {FEATURES.payments && (
            <>
              <StatCard title="Earnings" value={formatMoney(a.totalDoctorEarnings)} icon={Wallet} />
              <StatCard title="Refunded" value={formatMoney(a.totalDoctorRefunded)} icon={Wallet} />
            </>
          )}
        </div>
      )}
    </div>
  );
}
