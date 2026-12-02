"use client";

import { PageHeader } from "@/components/shared/page-header";
import { StatCard } from "@/components/shared/stat-card";
import { Skeleton } from "@/components/ui/skeleton";
import { usePatientAnalytics } from "@/hooks";
import { FEATURES } from "@/lib/features";
import { formatMoney } from "@/utils";
import { CalendarCheck, CalendarX, CheckCircle, Wallet } from "lucide-react";

export default function PatientDashboardPage() {
  const { data, isLoading } = usePatientAnalytics();
  const a = (data as { data?: Record<string, number> })?.data;

  return (
    <div className="flex flex-col gap-6 p-4 md:p-6">
      <PageHeader
        title="Patient dashboard"
        description="Your appointments, spending and upcoming visits."
      />
      {isLoading && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-28 w-full" />
          ))}
        </div>
      )}
      {a && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard title="Total appointments" value={a.totalAppointments} icon={CalendarCheck} />
          <StatCard title="Upcoming" value={a.upcomingAppointments} icon={CalendarCheck} />
          <StatCard title="Completed" value={a.completedAppointments} icon={CheckCircle} />
          <StatCard title="Cancelled" value={a.cancelledAppointments} icon={CalendarX} />
          {FEATURES.payments && (
            <>
              <StatCard title="Total spent" value={formatMoney(a.totalAmountSpent)} icon={Wallet} />
              <StatCard title="Total refunded" value={formatMoney(a.totalRefunded)} icon={Wallet} />
            </>
          )}
        </div>
      )}
    </div>
  );
}
