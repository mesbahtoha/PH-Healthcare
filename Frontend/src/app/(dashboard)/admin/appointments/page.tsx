"use client";

import { useAllAppointments, useCancelAppointment } from "@/hooks";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Select } from "@/components/ui/select";
import { StatusBadge } from "@/components/shared/status-badge";
import { DataPagination } from "@/components/shared/data-pagination";
import { EmptyState } from "@/components/shared/empty-state";
import { TableSkeleton } from "@/components/shared/table-skeleton";
import { PageHeader } from "@/components/shared/page-header";
import { toast } from "@/components/ui/toast";
import { getApiErrorMessage } from "@/lib/apiClient";
import { formatDateTime } from "@/utils";
import { useState } from "react";

export default function AdminAppointmentsPage() {
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState("");
  const [query, setQuery] = useState<Record<string, string | number>>({ page: 1, limit: 10 });
  const { data, isLoading, refetch } = useAllAppointments(query);
  const payload = data as { data?: { data?: Record<string, unknown>[]; meta?: { page: number; limit: number; total: number; totalPages: number } } };
  const appointments = payload?.data?.data ?? [];
  const meta = payload?.data?.meta;
  const { mutate: cancel } = useCancelAppointment();

  return (
    <div className="flex flex-col gap-6 p-4 md:p-6">
      <PageHeader title="Appointments" description="Every appointment across the platform." />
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
      </div>
      {isLoading && <TableSkeleton rows={6} />}
      {!isLoading && appointments.length === 0 && <EmptyState title="No appointments" />}
      <div className="grid gap-3">
        {!isLoading &&
          appointments.map((a) => {
            const appt = a as Record<string, unknown>;
            const patient = appt.patient as Record<string, unknown> | undefined;
            const doctor = appt.doctor as Record<string, unknown> | undefined;
            return (
              <Card key={appt.id as string}>
                <CardContent className="flex flex-col gap-2 py-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="text-sm">
                    <p className="font-medium">{String(patient?.name || "Patient")} → {String(doctor?.name || "Doctor")}</p>
                    <p className="text-muted-foreground">{formatDateTime(appt.createdAt as string)} · Serial {String(appt.serialNumber ?? "—")}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <StatusBadge status={String(appt.status)} />
                    {!["CANCELLED", "COMPLETED", "ONGOING"].includes(String(appt.status)) && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() =>
                          cancel(
                            { appointmentId: String(appt.id) },
                            {
                              onSuccess: () => {
                                toast.add({ title: "Cancelled", type: "success" });
                                refetch();
                              },
                              onError: (err) => toast.add({ title: "Failed", description: getApiErrorMessage(err, "Try again"), type: "error" }),
                            },
                          )
                        }
                      >
                        Cancel
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })}
      </div>
      <DataPagination meta={meta} onPage={(p) => { setPage(p); setQuery((q) => ({ ...q, page: p })); }} />
    </div>
  );
}
