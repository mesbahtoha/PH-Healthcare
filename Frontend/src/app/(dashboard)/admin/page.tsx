"use client";

import { PageHeader } from "@/components/shared/page-header";
import { StatCard } from "@/components/shared/stat-card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  AppointmentsTrendChart,
  ChartCard,
  HorizontalBarChart,
  SimpleBarChart,
  StatusDonutChart,
} from "@/components/dashboard/charts";
import { useAdminAnalytics } from "@/hooks";
import { FEATURES } from "@/lib/features";
import { type AdminAnalytics } from "@/types";
import { formatMoney } from "@/utils";
import {
  CalendarCheck,
  CheckCircle2,
  ClipboardList,
  ShieldCheck,
  Stethoscope,
  Users,
  XCircle,
  Wallet,
} from "lucide-react";

export default function AdminDashboardPage() {
  const { data, isLoading } = useAdminAnalytics();
  const analytics = (data as { data?: AdminAnalytics })?.data;
  const charts = analytics?.charts;

  const completionRate =
    analytics && analytics.totalAppointments > 0
      ? Math.round(
          (analytics.totalCompletedAppointments /
            analytics.totalAppointments) *
            100,
        )
      : 0;

  return (
    <div className="flex flex-col gap-6 p-4 md:p-6">
      <PageHeader
        title="Admin dashboard"
        description="Platform-wide activity, doctor pipeline and booking health."
      />

      {isLoading && (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {Array.from({ length: 8 }).map((_, index) => (
              <Skeleton key={index} className="h-28 w-full" />
            ))}
          </div>
          <div className="grid gap-4 lg:grid-cols-3">
            <Skeleton className="h-[380px] w-full lg:col-span-2" />
            <Skeleton className="h-[380px] w-full" />
          </div>
        </>
      )}

      {analytics && charts && (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              title="Total doctors"
              value={analytics.totalDoctors}
              hint={`${analytics.totalApprovedDoctors} approved`}
              icon={Stethoscope}
            />
            <StatCard
              title="Pending applications"
              value={analytics.totalPendingDoctorApplications}
              hint="Awaiting admin review"
              icon={ClipboardList}
            />
            <StatCard
              title="Total patients"
              value={analytics.totalPatients}
              hint="Registered patient accounts"
              icon={Users}
            />
            <StatCard
              title="Total appointments"
              value={analytics.totalAppointments}
              hint={`${completionRate}% completion rate`}
              icon={CalendarCheck}
            />
            <StatCard
              title="Completed visits"
              value={analytics.totalCompletedAppointments}
              hint="Successfully finished"
              icon={CheckCircle2}
            />
            <StatCard
              title="Cancelled visits"
              value={analytics.totalCancelledAppointments}
              hint="Cancelled by patients or admins"
              icon={XCircle}
            />
            <StatCard
              title="Approved doctors"
              value={analytics.totalApprovedDoctors}
              hint="Visible in the public directory"
              icon={ShieldCheck}
            />
            <StatCard
              title="Rejected applications"
              value={analytics.totalRejectedDoctors}
              hint="Not allowed to practise"
              icon={XCircle}
            />
            {FEATURES.payments && (
              <>
                <StatCard
                  title="Revenue"
                  value={formatMoney(analytics.totalRevenue)}
                  hint="Paid consultations"
                  icon={Wallet}
                />
                <StatCard
                  title="Refunded"
                  value={formatMoney(analytics.totalRefunded)}
                  hint="Returned to patients"
                  icon={Wallet}
                />
              </>
            )}
          </div>

          <div className="grid gap-4 lg:grid-cols-3">
            <ChartCard
              className="lg:col-span-2"
              title="Appointment activity"
              description="Booked, completed and cancelled visits over the last 14 days"
              action={
                <span className="rounded-full bg-indigo-50 px-2.5 py-1 text-[11px] font-semibold text-indigo-700">
                  Last 14 days
                </span>
              }
            >
              <AppointmentsTrendChart data={charts.appointmentsByDay} />
            </ChartCard>

            <ChartCard
              title="Appointment status"
              description="Distribution across every booking"
            >
              <StatusDonutChart
                data={charts.statusBreakdown}
                totalLabel="Appointments"
              />
            </ChartCard>

            <ChartCard
              title="Doctor verification"
              description="Application pipeline across all doctors"
            >
              <StatusDonutChart
                data={charts.doctorVerification}
                totalLabel="Doctors"
                centerValue={analytics.totalDoctors}
              />
            </ChartCard>

            <ChartCard
              title="New patients"
              description="Registrations over the last 14 days"
            >
              <SimpleBarChart
                data={charts.patientsByDay}
                dataKey="count"
                name="New patients"
                color="#0ea5e9"
                valueFormatter={(value) => String(value)}
              />
            </ChartCard>

            <ChartCard
              title="Top specializations"
              description="Approved doctors grouped by specialty"
            >
              <HorizontalBarChart
                data={charts.topSpecializations}
                name="Doctors"
                color="#8b5cf6"
              />
            </ChartCard>

            {FEATURES.payments && (
              <ChartCard
                className="lg:col-span-3"
                title="Revenue trend"
                description="Paid consultations over the last 14 days"
              >
                <SimpleBarChart
                  data={charts.revenueByDay}
                  dataKey="amount"
                  name="Revenue"
                  color="#10b981"
                  height={280}
                  valueFormatter={(value) => formatMoney(value)}
                  axisFormatter={(value) =>
                    value >= 1000
                      ? `${Math.round(value / 1000)}k`
                      : String(value)
                  }
                />
              </ChartCard>
            )}
          </div>
        </>
      )}
    </div>
  );
}
