"use client";

import {
  useCreateSchedule,
  useDeleteSchedule,
  useMySchedules,
  usePublishSchedule,
  useUpdateSchedule,
} from "@/hooks";
import { useForm } from "@tanstack/react-form";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Dialog } from "@/components/ui/dialog";
import { StatusBadge } from "@/components/shared/status-badge";
import { DataPagination } from "@/components/shared/data-pagination";
import { EmptyState } from "@/components/shared/empty-state";
import { TableSkeleton } from "@/components/shared/table-skeleton";
import { PageHeader } from "@/components/shared/page-header";
import { toast } from "@/components/ui/toast";
import { scheduleSchema } from "@/validation";
import { getApiErrorMessage } from "@/lib/apiClient";
import { combineDateTime, formatDateTime } from "@/utils";
import { useState } from "react";

export default function DoctorSchedulesPage() {
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState("");
  const [query, setQuery] = useState<Record<string, string | number>>({ page: 1, limit: 10 });
  const [editing, setEditing] = useState<Record<string, unknown> | null>(null);

  const { data, isLoading, refetch } = useMySchedules(query);
  const payload = data as { data?: { data?: Record<string, unknown>[]; meta?: { page: number; limit: number; total: number; totalPages: number } } };
  const schedules = payload?.data?.data ?? [];
  const meta = payload?.data?.meta;

  const { mutate: create, isPending: creating } = useCreateSchedule();
  const { mutate: publish } = usePublishSchedule();
  const { mutate: remove } = useDeleteSchedule();
  const { mutate: update, isPending: updating } = useUpdateSchedule();

  const form = useForm({
    defaultValues: { date: "", startTime: "", endTime: "", meetingLink: "" },
    validators: { onSubmit: scheduleSchema },
    onSubmit: ({ value, formApi }) => {
      create(
        {
          startDateTime: combineDateTime(value.date, value.startTime),
          endDateTime: combineDateTime(value.date, value.endTime),
          meetingLink: value.meetingLink,
        },
        {
          onSuccess: () => {
            toast.add({ title: "Schedule created as draft", type: "success" });
            formApi.reset();
            refetch();
          },
          onError: (err) =>
            toast.add({ title: "Create failed", description: getApiErrorMessage(err, "Try again"), type: "error" }),
        },
      );
    },
  });

  return (
    <div className="flex flex-col gap-6 p-4 md:p-6">
      <PageHeader title="Schedules" description="One schedule per day, 3–8 hours, 20-minute slots." />

      <Card>
        <CardHeader>
          <CardTitle>Create schedule (draft)</CardTitle>
        </CardHeader>
        <CardContent>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              form.handleSubmit();
            }}
          >
            <FieldGroup>
              <div className="grid gap-4 md:grid-cols-2">
                <form.Field name="date">
                  {(field) => (
                    <Field data-invalid={field.state.meta.isTouched && !field.state.meta.isValid}>
                      <FieldLabel>Date</FieldLabel>
                      <Input type="date" value={field.state.value} onChange={(e) => field.handleChange(e.target.value)} onBlur={field.handleBlur} />
                      <FieldError errors={field.state.meta.errors} />
                    </Field>
                  )}
                </form.Field>
                <form.Field name="meetingLink">
                  {(field) => (
                    <Field data-invalid={field.state.meta.isTouched && !field.state.meta.isValid}>
                      <FieldLabel>Meeting link</FieldLabel>
                      <Input placeholder="https://meet.google.com/..." value={field.state.value} onChange={(e) => field.handleChange(e.target.value)} onBlur={field.handleBlur} />
                      <FieldError errors={field.state.meta.errors} />
                    </Field>
                  )}
                </form.Field>
                <form.Field name="startTime">
                  {(field) => (
                    <Field data-invalid={field.state.meta.isTouched && !field.state.meta.isValid}>
                      <FieldLabel>Start time</FieldLabel>
                      <Input type="time" value={field.state.value} onChange={(e) => field.handleChange(e.target.value)} onBlur={field.handleBlur} />
                      <FieldError errors={field.state.meta.errors} />
                    </Field>
                  )}
                </form.Field>
                <form.Field name="endTime">
                  {(field) => (
                    <Field data-invalid={field.state.meta.isTouched && !field.state.meta.isValid}>
                      <FieldLabel>End time</FieldLabel>
                      <Input type="time" value={field.state.value} onChange={(e) => field.handleChange(e.target.value)} onBlur={field.handleBlur} />
                      <FieldError errors={field.state.meta.errors} />
                    </Field>
                  )}
                </form.Field>
              </div>
              <Button type="submit" disabled={creating}>
                {creating ? "Creating..." : "Create draft"}
              </Button>
            </FieldGroup>
          </form>
        </CardContent>
      </Card>

      <div className="flex flex-col gap-3 rounded-xl border p-4 sm:flex-row">
        <Select value={status} onChange={(e) => setStatus(e.target.value)} className="sm:max-w-xs">
          <option value="">All statuses</option>
          <option value="DRAFT">Draft</option>
          <option value="PUBLISHED">Published</option>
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
      {!isLoading && schedules.length === 0 && (
        <EmptyState title="No schedules" description="Create your first schedule above." />
      )}
      <div className="grid gap-3">
        {!isLoading &&
          schedules.map((s) => (
            <Card key={s.id as string}>
              <CardContent className="flex flex-col gap-2 py-4">
                <div className="flex flex-wrap items-center gap-2">
                  <StatusBadge status={String(s.status)} />
                  <span className="text-xs text-muted-foreground">
                    {String(s.availableSlots)}/{String(s.totalSlots)} slots open
                  </span>
                </div>
                <p className="text-sm font-medium">
                  {formatDateTime(s.startDateTime as string)} — {formatDateTime(s.endDateTime as string)}
                </p>
                <a href={String(s.meetingLink)} target="_blank" rel="noreferrer" className="text-sm text-primary underline">
                  {String(s.meetingLink)}
                </a>
                <div className="flex flex-wrap gap-2">
                  {String(s.status) === "DRAFT" && (
                    <Button
                      size="sm"
                      onClick={() =>
                        publish(String(s.id), {
                          onSuccess: () => toast.add({ title: "Published", type: "success" }),
                          onError: (err) =>
                            toast.add({ title: "Publish failed", description: getApiErrorMessage(err, "Try again"), type: "error" }),
                        })
                      }
                    >
                      Publish
                    </Button>
                  )}
                  <Button size="sm" variant="outline" onClick={() => setEditing(s)}>
                    Edit
                  </Button>
                  <Button
                    size="sm"
                    variant="destructive"
                    onClick={() =>
                      remove(String(s.id), {
                        onSuccess: () => toast.add({ title: "Schedule deleted", type: "success" }),
                        onError: (err) =>
                          toast.add({ title: "Delete failed", description: getApiErrorMessage(err, "Try again"), type: "error" }),
                      })
                    }
                  >
                    Delete
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
      </div>
      <DataPagination meta={meta} onPage={(p) => { setPage(p); setQuery((q) => ({ ...q, page: p })); }} />

      <Dialog open={!!editing} onClose={() => setEditing(null)}>
        <h3 className="font-semibold">Edit meeting link</h3>
        <p className="mt-1 text-sm text-muted-foreground">
          Date is locked after publishing. Time can change only before the first booking.
        </p>
        <form
          className="mt-4 flex flex-col gap-3"
          onSubmit={(e) => {
            e.preventDefault();
            const link = (new FormData(e.currentTarget).get("meetingLink") as string) || "";
            if (!editing) return;
            update(
              { scheduleId: String(editing.id), payload: { meetingLink: link } },
              {
                onSuccess: () => {
                  toast.add({ title: "Schedule updated", type: "success" });
                  setEditing(null);
                  refetch();
                },
                onError: (err) =>
                  toast.add({ title: "Update failed", description: getApiErrorMessage(err, "Try again"), type: "error" }),
              },
            );
          }}
        >
          <Input name="meetingLink" defaultValue={String(editing?.meetingLink || "")} placeholder="https://..." />
          <Button type="submit" disabled={updating}>
            {updating ? "Saving..." : "Save"}
          </Button>
        </form>
      </Dialog>
    </div>
  );
}
