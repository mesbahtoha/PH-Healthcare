"use client";

import { PageHeader } from "@/components/shared/page-header";
import { StatCard } from "@/components/shared/stat-card";
import { Skeleton } from "@/components/ui/skeleton";
import { useAdminAnalytics } from "@/hooks";
import { FEATURES } from "@/lib/features";
import { formatMoney } from "@/utils";
import { CalendarCheck, Stethoscope, Users, Wallet } from "lucide-react";

export default function AdminDashboardPage() {
  const { data, isLoading } = useAdminAnalytics();
  const a = (data as { data?: Record<string, number> })?.data;

  return (
    <div className="flex flex-col gap-6 p-4 md:p-6">
      <PageHeader title="Admin dashboard" description="Platform-wide activity and revenue." />
      {isLoading && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <Skeleton key={i} className="h-28 w-full" />
          ))}
        </div>
      )}
      {a && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard title="Total doctors" value={a.totalDoctors} icon={Stethoscope} />
          <StatCard title="Pending applications" value={a.totalPendingDoctorApplications} icon={Users} />
          <StatCard title="Approved doctors" value={a.totalApprovedDoctors} icon={Stethoscope} />
          <StatCard title="Rejected" value={a.totalRejectedDoctors} icon={Users} />
          <StatCard title="Total patients" value={a.totalPatients} icon={Users} />
          <StatCard title="Total appointments" value={a.totalAppointments} icon={CalendarCheck} />
          <StatCard title="Completed" value={a.totalCompletedAppointments} icon={CalendarCheck} />
          <StatCard title="Cancelled" value={a.totalCancelledAppointments} icon={CalendarCheck} />
          {FEATURES.payments && (
            <>
              <StatCard title="Revenue" value={formatMoney(a.totalRevenue)} icon={Wallet} />
              <StatCard title="Refunded" value={formatMoney(a.totalRefunded)} icon={Wallet} />
            </>
          )}
        </div>
      )}
    </div>
  );
}
