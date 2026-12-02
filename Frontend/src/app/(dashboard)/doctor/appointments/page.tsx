"use client";

import { useCreatePrescription, useDoctorAppointments, useUpdateAppointmentStatus } from "@/hooks";
import { useForm } from "@tanstack/react-form";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Select } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Dialog } from "@/components/ui/dialog";
import { StatusBadge } from "@/components/shared/status-badge";
import { DataPagination } from "@/components/shared/data-pagination";
import { EmptyState } from "@/components/shared/empty-state";
import { TableSkeleton } from "@/components/shared/table-skeleton";
import { PageHeader } from "@/components/shared/page-header";
import { toast } from "@/components/ui/toast";
import { prescriptionSchema } from "@/validation";
import { getApiErrorMessage } from "@/lib/apiClient";
import { formatDateTime } from "@/utils";
import { useState } from "react";

export default function DoctorAppointmentsPage() {
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState("");
  const [query, setQuery] = useState<Record<string, string | number>>({ page: 1, limit: 10 });
  const [rxFor, setRxFor] = useState<string | null>(null);

  const { data, isLoading } = useDoctorAppointments(query);
  const payload = data as { data?: { data?: Record<string, unknown>[]; meta?: { page: number; limit: number; total: number; totalPages: number } } };
  const appointments = payload?.data?.data ?? [];
  const meta = payload?.data?.meta;

  const { mutate: updateStatus } = useUpdateAppointmentStatus();
  const { mutate: createRx, isPending: creatingRx } = useCreatePrescription();

  const rxForm = useForm({
    defaultValues: {
      appointmentId: "",
      findings: "",
      medicines: [{ name: "", dosage: "", duration: "", instructions: "" }],
    },
    validators: { onSubmit: prescriptionSchema as never },
    onSubmit: ({ value }) => {
      createRx(
        {
          appointmentId: value.appointmentId,
          findings: value.findings,
          medicines: value.medicines,
        },
        {
          onSuccess: () => {
            toast.add({ title: "Prescription sent", type: "success" });
            setRxFor(null);
            rxForm.reset();
          },
          onError: (err) =>
            toast.add({ title: "Failed", description: getApiErrorMessage(err, "Try again"), type: "error" }),
        },
      );
    },
  });

  const openRx = (appointmentId: string) => {
    rxForm.setFieldValue("appointmentId", appointmentId);
    setRxFor(appointmentId);
  };

  return (
    <div className="flex flex-col gap-6 p-4 md:p-6">
      <PageHeader title="Appointments" description="Consultation queue: confirmed → ongoing → completed." />
      <div className="flex flex-col gap-3 rounded-xl border p-4 sm:flex-row">
        <Select value={status} onChange={(e) => setStatus(e.target.value)} className="sm:max-w-xs">
          <option value="">All statuses</option>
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

      {isLoading && <TableSkeleton rows={5} />}
      {!isLoading && appointments.length === 0 && (
        <EmptyState title="No appointments" description="Appointments for your schedules appear here." />
      )}
      <div className="grid gap-3">
        {!isLoading &&
          appointments.map((a) => {
            const appt = a as Record<string, unknown>;
            const patient = appt.patient as Record<string, unknown> | undefined;
            const schedule = appt.schedule as Record<string, unknown> | undefined;
            return (
              <Card key={appt.id as string}>
                <CardContent className="flex flex-col gap-2 py-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusBadge status={String(appt.status)} />
                    {appt.serialNumber ? <span className="text-xs">Serial #{String(appt.serialNumber)}</span> : null}
                  </div>
                  <p className="text-sm font-medium">{String(patient?.name || "Patient")} · {String(patient?.email || "")}</p>
                  <p className="text-sm text-muted-foreground">
                    {appt.joiningTime ? formatDateTime(appt.joiningTime as string) : schedule ? formatDateTime(schedule.startDateTime as string) : ""}
                  </p>
                  {schedule?.meetingLink ? (
                    <a href={String(schedule.meetingLink)} target="_blank" rel="noreferrer" className="text-sm text-primary underline">
                      Open meeting link
                    </a>
                  ) : null}
                  <div className="flex flex-wrap gap-2">
                    {String(appt.status) === "CONFIRMED" && (
                      <Button
                        size="sm"
                        onClick={() =>
                          updateStatus(
                            { appointmentId: String(appt.id), status: "ONGOING" },
                            {
                              onSuccess: () => toast.add({ title: "Consultation started", type: "success" }),
                              onError: (err) => toast.add({ title: "Failed", description: getApiErrorMessage(err, "Try again"), type: "error" }),
                            },
                          )
                        }
                      >
                        Start (Ongoing)
                      </Button>
                    )}
                    {String(appt.status) === "ONGOING" && (
                      <Button
                        size="sm"
                        onClick={() =>
                          updateStatus(
                            { appointmentId: String(appt.id), status: "COMPLETED" },
                            {
                              onSuccess: () => toast.add({ title: "Marked completed", type: "success" }),
                              onError: (err) => toast.add({ title: "Failed", description: getApiErrorMessage(err, "Try again"), type: "error" }),
                            },
                          )
                        }
                      >
                        Complete
                      </Button>
                    )}
                    {String(appt.status) === "COMPLETED" && (
                      <Button size="sm" variant="outline" onClick={() => openRx(String(appt.id))}>
                        Write prescription
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })}
      </div>
      <DataPagination meta={meta} onPage={(p) => { setPage(p); setQuery((q) => ({ ...q, page: p })); }} />

      <Dialog open={!!rxFor} onClose={() => setRxFor(null)} className="max-w-2xl">
        <h3 className="font-semibold">Write prescription</h3>
        <form
          className="mt-4 flex flex-col gap-3"
          onSubmit={(e) => {
            e.preventDefault();
            rxForm.handleSubmit();
          }}
        >
          <rxForm.Field name="findings">
            {(field) => (
              <div className="flex flex-col gap-1">
                <label className="text-sm font-medium">Findings</label>
                <Textarea value={field.state.value} onChange={(e) => field.handleChange(e.target.value)} rows={3} />
                {field.state.meta.errors?.[0] ? <p className="text-xs text-red-600">{String(field.state.meta.errors[0])}</p> : null}
              </div>
            )}
          </rxForm.Field>
          <rxForm.Field name="medicines" mode="array">
            {(field) => (
              <div className="flex flex-col gap-3">
                {(field.state.value as { name: string; dosage: string; duration: string; instructions?: string }[]).map((_, i) => (
                  <div key={i} className="grid gap-2 rounded-lg border p-3 md:grid-cols-2">
                    <Input placeholder="Medicine name" value={(field.state.value as never[])[i] ? ((field.state.value as Record<string, string>[])[i]?.name || "") : ""} onChange={(e) => field.setValue((prev) => { const next = [...(prev as Record<string, string>[])]; next[i] = { ...(next[i] || {}), name: e.target.value }; return next as never; })} />
                    <Input placeholder="Dosage" value={((field.state.value as Record<string, string>[])[i]?.dosage || "")} onChange={(e) => field.setValue((prev) => { const next = [...(prev as Record<string, string>[])]; next[i] = { ...(next[i] || {}), dosage: e.target.value }; return next as never; })} />
                    <Input placeholder="Duration" value={((field.state.value as Record<string, string>[])[i]?.duration || "")} onChange={(e) => field.setValue((prev) => { const next = [...(prev as Record<string, string>[])]; next[i] = { ...(next[i] || {}), duration: e.target.value }; return next as never; })} />
                    <Input placeholder="Instructions (optional)" value={((field.state.value as Record<string, string>[])[i]?.instructions || "")} onChange={(e) => field.setValue((prev) => { const next = [...(prev as Record<string, string>[])]; next[i] = { ...(next[i] || {}), instructions: e.target.value }; return next as never; })} />
                  </div>
                ))}
                <Button type="button" variant="outline" onClick={() => field.pushValue({ name: "", dosage: "", duration: "", instructions: "" } as never)}>
                  Add medicine
                </Button>
              </div>
            )}
          </rxForm.Field>
          <Button type="submit" disabled={creatingRx}>
            {creatingRx ? "Sending..." : "Send prescription"}
          </Button>
        </form>
      </Dialog>
    </div>
  );
}
