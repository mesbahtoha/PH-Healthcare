"use client";

import { useAdmins, useCreateAdmin, useUpdateUserStatus, useGetMe } from "@/hooks";
import { useForm } from "@tanstack/react-form";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { StatusBadge } from "@/components/shared/status-badge";
import { DataPagination } from "@/components/shared/data-pagination";
import { EmptyState } from "@/components/shared/empty-state";
import { TableSkeleton } from "@/components/shared/table-skeleton";
import { PageHeader } from "@/components/shared/page-header";
import { toast } from "@/components/ui/toast";
import { createAdminSchema } from "@/validation";
import { getApiErrorMessage } from "@/lib/apiClient";
import { useState } from "react";

export default function AdminAdminsPage() {
  const { data: meRes } = useGetMe();
  const myRole = (meRes as { data?: { role?: string } })?.data?.role;
  const [query, setQuery] = useState<Record<string, string | number>>({ page: 1, limit: 10 });
  const { data, isLoading, refetch } = useAdmins(query);
  const payload = data as { data?: { data?: Record<string, unknown>[]; meta?: { page: number; limit: number; total: number; totalPages: number } } };
  const admins = payload?.data?.data ?? [];
  const meta = payload?.data?.meta;

  const { mutate: create, isPending: creating } = useCreateAdmin();
  const { mutate: updateStatus } = useUpdateUserStatus();

  const form = useForm({
    defaultValues: { name: "", email: "", role: "ADMIN" as "ADMIN" | "SUPER_ADMIN", personalEmail: "" },
    validators: { onSubmit: createAdminSchema as never },
    onSubmit: ({ value, formApi }) => {
      create(
        { name: value.name, email: value.email, role: value.role, personalEmail: value.personalEmail || undefined },
        {
          onSuccess: (res) => {
            const pwd = (res as { data?: { generatedPassword?: string } })?.data?.generatedPassword;
            toast.add({ title: "Admin created", description: pwd ? `Temp password: ${pwd}` : undefined, type: "success" });
            formApi.reset();
            refetch();
          },
          onError: (err) => toast.add({ title: "Create failed", description: getApiErrorMessage(err, "Try again"), type: "error" }),
        },
      );
    },
  });

  return (
    <div className="flex flex-col gap-6 p-4 md:p-6">
      <PageHeader title="Admins" description="Create admins and manage access. Only Super Admin can create/block admins." />
      <Card>
        <CardHeader>
          <CardTitle>Create admin</CardTitle>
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
                <form.Field name="name">
                  {(field) => (
                    <Field data-invalid={field.state.meta.isTouched && !field.state.meta.isValid}>
                      <FieldLabel>Name</FieldLabel>
                      <Input value={field.state.value} onChange={(e) => field.handleChange(e.target.value)} onBlur={field.handleBlur} />
                      <FieldError errors={field.state.meta.errors} />
                    </Field>
                  )}
                </form.Field>
                <form.Field name="email">
                  {(field) => (
                    <Field data-invalid={field.state.meta.isTouched && !field.state.meta.isValid}>
                      <FieldLabel>Organization email (login)</FieldLabel>
                      <Input value={field.state.value} onChange={(e) => field.handleChange(e.target.value)} onBlur={field.handleBlur} />
                      <FieldError errors={field.state.meta.errors} />
                    </Field>
                  )}
                </form.Field>
                <form.Field name="role">
                  {(field) => (
                    <Field>
                      <FieldLabel>Role</FieldLabel>
                      <Select value={field.state.value} onChange={(e) => field.handleChange(e.target.value as "ADMIN" | "SUPER_ADMIN")}>
                        <option value="ADMIN">Admin</option>
                        <option value="SUPER_ADMIN" disabled={myRole !== "SUPER_ADMIN"}>
                          Super Admin
                        </option>
                      </Select>
                    </Field>
                  )}
                </form.Field>
                <form.Field name="personalEmail">
                  {(field) => (
                    <Field data-invalid={field.state.meta.isTouched && !field.state.meta.isValid}>
                      <FieldLabel>Personal email (invite goes here)</FieldLabel>
                      <Input value={field.state.value} onChange={(e) => field.handleChange(e.target.value)} onBlur={field.handleBlur} />
                      <FieldError errors={field.state.meta.errors} />
                    </Field>
                  )}
                </form.Field>
              </div>
              <Button type="submit" disabled={creating}>
                {creating ? "Creating..." : "Create admin"}
              </Button>
            </FieldGroup>
          </form>
        </CardContent>
      </Card>

      {isLoading && <TableSkeleton rows={5} />}
      {!isLoading && admins.length === 0 && <EmptyState title="No admins" />}
      <div className="grid gap-3">
        {!isLoading &&
          admins.map((u) => (
            <Card key={u.id as string}>
              <CardContent className="flex flex-col gap-2 py-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="font-medium">{String(u.name)}</p>
                  <p className="text-sm text-muted-foreground">{String(u.email)} · {String(u.role)}</p>
                </div>
                <div className="flex items-center gap-2">
                  <StatusBadge status={String(u.status)} />
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={myRole !== "SUPER_ADMIN"}
                    onClick={() =>
                      updateStatus(
                        { userId: String(u.id), status: u.status === "BLOCKED" ? "ACTIVE" : "BLOCKED" },
                        {
                          onSuccess: () => {
                            toast.add({ title: "Status updated", type: "success" });
                            refetch();
                          },
                          onError: (err) => toast.add({ title: "Failed", description: getApiErrorMessage(err, "Only Super Admin can modify admins"), type: "error" }),
                        },
                      )
                    }
                  >
                    {u.status === "BLOCKED" ? "Unblock" : "Block"}
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
      </div>
      <DataPagination meta={meta} onPage={(page) => setQuery((q) => ({ ...q, page }))} />
    </div>
  );
}
