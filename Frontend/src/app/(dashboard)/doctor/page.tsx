"use client";

import { PageHeader } from "@/components/shared/page-header";
import { StatCard } from "@/components/shared/stat-card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  AppointmentsTrendChart,
  ChartCard,
  SimpleBarChart,
  StatusDonutChart,
} from "@/components/dashboard/charts";
import { useDoctorAnalytics } from "@/hooks";
import { FEATURES } from "@/lib/features";
import { type DoctorAnalytics } from "@/types";
import { formatMoney } from "@/utils";
import {
  CalendarCheck,
  CalendarClock,
  CheckCircle2,
  Clock3,
  Wallet,
  XCircle,
} from "lucide-react";

function CompletionCard({
  completed,
  ongoing,
  upcoming,
  total,
}: {
  completed: number;
  ongoing: number;
  upcoming: number;
  total: number;
}) {
  const rate = total > 0 ? Math.round((completed / total) * 100) : 0;

  const rows = [
    { label: "Completed", value: completed, color: "bg-emerald-500" },
    { label: "Upcoming", value: upcoming, color: "bg-indigo-500" },
    { label: "Ongoing", value: ongoing, color: "bg-violet-500" },
  ];

  return (
    <div className="flex h-full flex-col justify-between gap-5">
      <div>
        <div className="flex items-end justify-between gap-3">
          <div>
            <p className="text-3xl font-extrabold tracking-tight text-slate-900 tabular-nums">
              {rate}%
            </p>
            <p className="mt-1 text-xs text-slate-500">
              of consultations completed successfully
            </p>
          </div>
          <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700">
            {completed} of {total}
          </span>
        </div>
        <div className="mt-4 h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
          <div
            className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-500 transition-all duration-500"
            style={{ width: `${Math.max(rate, total > 0 ? 2 : 0)}%` }}
          />
        </div>
      </div>

      <ul className="flex flex-col gap-2.5">
        {rows.map((row) => (
          <li key={row.label} className="flex items-center gap-2 text-xs">
            <span className={`h-2.5 w-2.5 rounded-full ${row.color}`} />
            <span className="text-slate-500">{row.label}</span>
            <span className="ml-auto font-semibold text-slate-900 tabular-nums">
              {row.value}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function DoctorDashboardPage() {
  const { data, isLoading } = useDoctorAnalytics();
  const analytics = (data as { data?: DoctorAnalytics })?.data;
  const charts = analytics?.charts;

  return (
    <div className="flex flex-col gap-6 p-4 md:p-6">
      <PageHeader
        title="Doctor dashboard"
        description="Consultation volume, schedule health and patient activity."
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
              title="Total schedules"
              value={analytics.totalSchedules}
              hint={`${analytics.publishedSchedules} published`}
              icon={CalendarClock}
            />
            <StatCard
              title="Total appointments"
              value={analytics.totalAppointments}
              hint="All-time consultations"
              icon={CalendarCheck}
            />
            <StatCard
              title="Upcoming"
              value={analytics.upcomingAppointments}
              hint="Confirmed and waiting"
              icon={Clock3}
            />
            <StatCard
              title="Ongoing"
              value={analytics.ongoingAppointments}
              hint="Consultations in progress"
              icon={CalendarCheck}
            />
            <StatCard
              title="Completed"
              value={analytics.completedAppointments}
              hint="Finished consultations"
              icon={CheckCircle2}
            />
            <StatCard
              title="Cancelled"
              value={analytics.cancelledAppointments}
              hint="Cancelled appointments"
              icon={XCircle}
            />
            {FEATURES.payments && (
              <>
                <StatCard
                  title="Earnings"
                  value={formatMoney(analytics.totalDoctorEarnings)}
                  hint="Paid consultations"
                  icon={Wallet}
                />
                <StatCard
                  title="Refunded"
                  value={formatMoney(analytics.totalDoctorRefunded)}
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
              description="All-time distribution of your bookings"
            >
              <StatusDonutChart
                data={charts.statusBreakdown}
                totalLabel="Appointments"
              />
            </ChartCard>

            <ChartCard
              title="Schedule status"
              description="Published vs draft schedules"
            >
              <StatusDonutChart
                data={charts.scheduleStatus}
                totalLabel="Schedules"
              />
            </ChartCard>

            <ChartCard
              className="lg:col-span-2"
              title="Consultation completion"
              description="How your booked visits progress"
            >
              <CompletionCard
                completed={analytics.completedAppointments}
                ongoing={analytics.ongoingAppointments}
                upcoming={analytics.upcomingAppointments}
                total={analytics.totalAppointments}
              />
            </ChartCard>

            {FEATURES.payments && (
              <ChartCard
                className="lg:col-span-3"
                title="Earnings trend"
                description="Paid consultations over the last 14 days"
              >
                <SimpleBarChart
                  data={charts.earningsByDay}
                  dataKey="amount"
                  name="Earnings"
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
