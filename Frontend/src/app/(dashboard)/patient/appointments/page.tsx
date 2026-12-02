"use client";

import { useCancelAppointment, useMyAppointments, usePayAppointment, usePrescription } from "@/hooks";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Select } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { StatusBadge } from "@/components/shared/status-badge";
import { DataPagination } from "@/components/shared/data-pagination";
import { EmptyState } from "@/components/shared/empty-state";
import { TableSkeleton } from "@/components/shared/table-skeleton";
import { PageHeader } from "@/components/shared/page-header";
import { Dialog } from "@/components/ui/dialog";
import { toast } from "@/components/ui/toast";
import { getApiErrorMessage } from "@/lib/apiClient";
import { FEATURES } from "@/lib/features";
import { formatDateTime } from "@/utils";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";

function PrescriptionButton({ appointmentId }: { appointmentId: string }) {
  const [open, setOpen] = useState(false);
  const { data, isLoading, isError, refetch } = usePrescription(appointmentId, open);
  const url = (data as { data?: { prescription?: string } })?.data?.prescription;
  return (
    <>
      <Button
        size="sm"
        variant="outline"
        onClick={() => {
          setOpen(true);
          refetch();
        }}
      >
        Prescription
      </Button>
      <Dialog open={open} onClose={() => setOpen(false)}>
        <h3 className="font-semibold">Prescription</h3>
        {isLoading && <p className="mt-2 text-sm">Loading...</p>}
        {isError && <p className="mt-2 text-sm text-muted-foreground">No prescription yet.</p>}
        {url && (
          <a href={url} target="_blank" rel="noreferrer" className="mt-2 text-sm text-primary underline">
            Open prescription PDF
          </a>
        )}
      </Dialog>
    </>
  );
}

function AppointmentsInner() {
  const searchParams = useSearchParams();
  const payment = searchParams.get("payment");
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState("");
  const [query, setQuery] = useState<Record<string, string | number>>({ page: 1, limit: 10 });

  const { data, isLoading, refetch } = useMyAppointments(query);
  const payload = data as { data?: Record<string, unknown>[]; meta?: { page: number; limit: number; total: number; totalPages: number } };
  const appointments = payload?.data ?? [];
  const meta = payload?.meta;

  const { mutate: cancel, isPending: cancelling } = useCancelAppointment();
  const { mutate: pay, isPending: paying } = usePayAppointment();

  useEffect(() => {
    if (!FEATURES.payments) return;
    if (payment === "success") toast.add({ title: "Payment successful", description: "Appointment confirmed. Invoice emailed.", type: "success" });
    if (payment === "failure") toast.add({ title: "Payment failed", description: "Try paying again.", type: "error" });
    if (payment === "cancel") toast.add({ title: "Payment cancelled", type: "error" });
  }, [payment]);

  return (
    <div className="flex flex-col gap-6 p-4 md:p-6">
      <PageHeader title="My appointments" description="Booked, ongoing, completed and cancelled visits." />
      <div className="flex flex-col gap-3 rounded-xl border p-4 sm:flex-row">
        <Select value={status} onChange={(e) => setStatus(e.target.value)} className="sm:max-w-xs">
          <option value="">All statuses</option>
          <option value="PENDING">Pending</option>
          <option value="CONFIRMED">Confirmed</option>
          <option value="ONGOING">Ongoing</option>
          <option value="COMPLETED">Completed</option>
          <option value="CANCELLED">Cancelled</option>
        </Select>
        <Button
          onClick={() => {
            setPage(1);
            setQuery({ page: 1, limit: 10, ...(status ? { status } : {}) });
          }}
        >
          Filter
        </Button>
        <Button variant="outline" onClick={() => refetch()}>
          Refresh
        </Button>
      </div>

      {isLoading && <TableSkeleton rows={5} />}
      {!isLoading && appointments.length === 0 && (
        <EmptyState title="No appointments" description="Book a doctor to get started." />
      )}
      <div className="grid gap-3">
        {!isLoading &&
          appointments.map((a) => {
            const appt = a as Record<string, unknown>;
            const doctor = appt.doctor as Record<string, unknown> | undefined;
            const schedule = appt.schedule as Record<string, unknown> | undefined;
            const paymentInfo = appt.payment as Record<string, unknown> | undefined;
            return (
              <Card key={appt.id as string}>
                <CardContent className="flex flex-col gap-3 py-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusBadge status={String(appt.status)} />
                    {FEATURES.payments && paymentInfo?.status ? <Badge variant="muted">{String(paymentInfo.status)}</Badge> : null}
                    {appt.serialNumber ? <Badge variant="info">Serial #{String(appt.serialNumber)}</Badge> : null}
                  </div>
                  <div className="text-sm">
                    <p className="font-medium">{String(doctor?.name || "Doctor")}</p>
                    <p className="text-muted-foreground">
                      {schedule ? formatDateTime(schedule.startDateTime as string) : ""}
                      {appt.joiningTime ? ` · Join at ${formatDateTime(appt.joiningTime as string)}` : ""}
                    </p>
                    {schedule?.meetingLink ? (
                      String(appt.status) !== "CANCELLED" ? (
                        <a href={String(schedule.meetingLink)} target="_blank" rel="noreferrer" className="text-primary underline">
                          Join meeting
                        </a>
                      ) : null
                    ) : null}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {FEATURES.payments && String(appt.status) === "PENDING" && (
                      <Button
                        size="sm"
                        disabled={paying}
                        onClick={() =>
                          pay(
                            { appointmentId: String(appt.id) },
                            {
                              onSuccess: (res) => {
                                const url = (res as { data?: { paymentUrl?: string } })?.data?.paymentUrl;
                                if (url) window.location.href = url;
                              },
                              onError: (err) =>
                                toast.add({ title: "Payment failed", description: getApiErrorMessage(err, "Try again"), type: "error" }),
                            },
                          )
                        }
                      >
                        Pay now
                      </Button>
                    )}
                    {!["CANCELLED", "COMPLETED", "ONGOING"].includes(String(appt.status)) && (
                      <Button
                        size="sm"
                        variant="outline"
                        disabled={cancelling}
                        onClick={() =>
                          cancel(
                            { appointmentId: String(appt.id) },
                            {
                              onSuccess: () => toast.add({ title: "Appointment cancelled", type: "success" }),
                              onError: (err) =>
                                toast.add({ title: "Cancel failed", description: getApiErrorMessage(err, "Try again"), type: "error" }),
                            },
                          )
                        }
                      >
                        Cancel
                      </Button>
                    )}
                    {String(appt.status) === "COMPLETED" && (
                      <PrescriptionButton appointmentId={String(appt.id)} />
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })}
      </div>
      <DataPagination
        meta={meta}
        onPage={(p) => {
          setPage(p);
          setQuery((q) => ({ ...q, page: p }));
        }}
      />
    </div>
  );
}

export default function PatientAppointmentsPage() {
  return (
    <Suspense fallback={<p className="p-6 text-sm">Loading...</p>}>
      <AppointmentsInner />
    </Suspense>
  );
}
