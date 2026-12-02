"use client";

import { useBookAppointment, usePublicDoctorProfile, useTodaysSchedules } from "@/hooks";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState } from "@/components/shared/empty-state";
import { DoctorAvatar } from "@/components/shared/doctor-avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "@/components/ui/toast";
import { getApiErrorMessage } from "@/lib/apiClient";
import { FEATURES } from "@/lib/features";
import { formatDateTime, formatMoney } from "@/utils";
import { useRouter } from "next/navigation";
import { use } from "react";

export default function PatientDoctorDetailPage({
  params,
}: {
  params: Promise<{ doctorId: string }>;
}) {
  const { doctorId } = use(params);
  const { data: doctorRes, isLoading } = usePublicDoctorProfile(doctorId);
  const doctor = (doctorRes as { data?: Record<string, unknown> })?.data;
  const { data: schedRes, isLoading: schedLoading, refetch } = useTodaysSchedules({
    doctorId,
    page: 1,
    limit: 20,
  });
  const schedules =
    (schedRes as { data?: Record<string, unknown>[] })?.data ?? [];

  const { mutate: book, isPending: booking } = useBookAppointment();
  const router = useRouter();

  const handleBook = (scheduleId: string) => {
    book(
      { scheduleId },
      {
        onSuccess: (res) => {
          const url = (res as { data?: { paymentUrl?: string } })?.data?.paymentUrl;

          if (FEATURES.payments && url) {
            toast.add({ title: "Redirecting to payment", type: "success" });
            window.location.href = url;
            return;
          }

          toast.add({
            title: "Appointment booked",
            description: "Your slot is confirmed.",
            type: "success",
          });
          refetch();
          router.push("/patient/appointments");
        },
        onError: (err) =>
          toast.add({
            title: "Booking failed",
            description: getApiErrorMessage(err, "Could not book"),
            type: "error",
          }),
      },
    );
  };

  return (
    <div className="flex flex-col gap-6 p-4 md:p-6">
      {isLoading && <Skeleton className="h-48 w-full" />}
      {doctor && (
        <Card>
          <CardHeader>
            <div className="flex items-center gap-4">
              <DoctorAvatar
                name={String(doctor.name)}
                licenseNumber={doctor.licenseNumber as string | undefined}
                className="h-20 w-20"
              />
              <div>
                <CardTitle className="text-2xl">{doctor.name as string}</CardTitle>
                <p className="text-muted-foreground">{doctor.specialization as string}</p>
              </div>
            </div>
          </CardHeader>
          <CardContent className="grid gap-2 text-sm md:grid-cols-2">
            <p><span className="font-medium">Qualifications:</span> {doctor.qualifications as string}</p>
            <p><span className="font-medium">Experience:</span> {String(doctor.experienceYears)} years</p>
            <p><span className="font-medium">Fee:</span> {formatMoney(doctor.consultationFee as number | string)}</p>
            {doctor.bio ? <p className="md:col-span-2">{doctor.bio as string}</p> : null}
          </CardContent>
        </Card>
      )}

      <h2 className="text-lg font-semibold">Today&apos;s bookable schedules</h2>
      {schedLoading && <Skeleton className="h-24 w-full" />}
      {!schedLoading && schedules.length === 0 && (
        <EmptyState title="No slots today" description="All slots are booked or the schedule already started." />
      )}
      <div className="grid gap-3">
        {schedules.map((s) => (
          <Card key={s.id as string}>
            <CardContent className="flex flex-col gap-2 py-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="text-sm">
                <p className="font-medium">
                  {formatDateTime(s.startDateTime as string)} — {formatDateTime(s.endDateTime as string)}
                </p>
                <p className="text-muted-foreground">
                  {String(s.availableSlots)} of {String(s.totalSlots)} slots open
                </p>
              </div>
              <Button disabled={booking} onClick={() => handleBook(s.id as string)}>
                {booking
                  ? "Booking..."
                  : FEATURES.payments
                    ? "Book & pay"
                    : "Book appointment"}
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
