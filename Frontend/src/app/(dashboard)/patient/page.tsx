"use client";

import { PageHeader } from "@/components/shared/page-header";
import { StatCard } from "@/components/shared/stat-card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  ChartCard,
  HorizontalBarChart,
  MonthlyAppointmentsChart,
  SimpleBarChart,
  StatusDonutChart,
} from "@/components/dashboard/charts";
import { usePatientAnalytics } from "@/hooks";
import { FEATURES } from "@/lib/features";
import { type PatientAnalytics } from "@/types";
import { formatMoney } from "@/utils";
import {
  CalendarCheck,
  CalendarX,
  CheckCircle2,
  Clock3,
  Wallet,
} from "lucide-react";

export default function PatientDashboardPage() {
  const { data, isLoading } = usePatientAnalytics();
  const analytics = (data as { data?: PatientAnalytics })?.data;
  const charts = analytics?.charts;

  return (
    <div className="flex flex-col gap-6 p-4 md:p-6">
      <PageHeader
        title="Patient dashboard"
        description="Your care history, upcoming visits and doctor activity."
      />

      {isLoading && (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {Array.from({ length: 6 }).map((_, index) => (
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
              title="Total appointments"
              value={analytics.totalAppointments}
              hint="Every visit you have booked"
              icon={CalendarCheck}
            />
            <StatCard
              title="Upcoming"
              value={analytics.upcomingAppointments}
              hint="Confirmed and waiting"
              icon={Clock3}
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
              hint="Visits you cancelled"
              icon={CalendarX}
            />
            {FEATURES.payments && (
              <>
                <StatCard
                  title="Total spent"
                  value={formatMoney(analytics.totalAmountSpent)}
                  hint="Paid consultations"
                  icon={Wallet}
                />
                <StatCard
                  title="Refunded"
                  value={formatMoney(analytics.totalRefunded)}
                  hint="Returned to you"
                  icon={Wallet}
                />
              </>
            )}
          </div>

          <div className="grid gap-4 lg:grid-cols-3">
            <ChartCard
              className="lg:col-span-2"
              title="Visit history"
              description="Your appointments across the last six months"
              action={
                <span className="rounded-full bg-indigo-50 px-2.5 py-1 text-[11px] font-semibold text-indigo-700">
                  Last 6 months
                </span>
              }
            >
              <MonthlyAppointmentsChart data={charts.appointmentsByMonth} />
            </ChartCard>

            <ChartCard
              title="Appointment status"
              description="Where your bookings currently stand"
            >
              <StatusDonutChart
                data={charts.statusBreakdown}
                totalLabel="Appointments"
              />
            </ChartCard>

            <ChartCard
              className={FEATURES.payments ? "" : "lg:col-span-3"}
              title="Doctors you have seen"
              description="Your most frequent consultations"
            >
              <HorizontalBarChart
                data={charts.topDoctors}
                name="Visits"
                color="#6366f1"
              />
            </ChartCard>

            {FEATURES.payments && (
              <ChartCard
                className="lg:col-span-2"
                title="Spending by month"
                description="Consultation payments over the last six months"
              >
                <SimpleBarChart
                  data={charts.spendingByMonth}
                  dataKey="amount"
                  name="Spending"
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
