"use client";

import { usePublicDoctorProfile, useTodaysSchedules } from "@/hooks";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/shared/empty-state";
import { DoctorAvatar } from "@/components/shared/doctor-avatar";
import { formatDateTime, formatMoney } from "@/utils";
import Link from "next/link";
import { use } from "react";

export default function DoctorDetailPage({
  params,
}: {
  params: Promise<{ doctorId: string }>;
}) {
  const { doctorId } = use(params);
  const { data: doctorRes, isLoading } = usePublicDoctorProfile(doctorId);
  const doctor = (doctorRes as { data?: Record<string, unknown> })?.data;

  const { data: schedRes, isLoading: schedLoading } = useTodaysSchedules({
    doctorId,
    page: 1,
    limit: 10,
  });
  const schedules =
    (schedRes as { data?: Record<string, unknown>[] })?.data ?? [];

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      {isLoading && <Skeleton className="h-48 w-full" />}
      {!isLoading && !doctor && (
        <EmptyState title="Doctor not found" description="This profile is unavailable." />
      )}
      {doctor && (
        <>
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

          <h2 className="mt-8 text-xl font-semibold">Today&apos;s availability</h2>
          {schedLoading && <Skeleton className="mt-4 h-24 w-full" />}
          {!schedLoading && schedules.length === 0 && (
            <div className="mt-4">
              <EmptyState
                title="No slots today"
                description="This doctor has no bookable schedules left today."
              />
            </div>
          )}
          <div className="mt-4 grid gap-3">
            {schedules.map((s) => (
              <Card key={s.id as string}>
                <CardContent className="flex flex-col gap-2 py-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="text-sm">
                    <p className="font-medium">{formatDateTime(s.startDateTime as string)} — {formatDateTime(s.endDateTime as string)}</p>
                    <p className="text-muted-foreground">
                      {String(s.availableSlots)} of {String(s.totalSlots)} slots open
                    </p>
                  </div>
                  <Button render={<Link href={`/login?next=/patient/doctors`} />} nativeButton={false}>
                    Login to book
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
