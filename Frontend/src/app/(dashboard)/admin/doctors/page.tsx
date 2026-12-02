"use client";

import { useAdminDoctors, useUpdateUserStatus } from "@/hooks";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { StatusBadge } from "@/components/shared/status-badge";
import { DataPagination } from "@/components/shared/data-pagination";
import { EmptyState } from "@/components/shared/empty-state";
import { DoctorAvatar } from "@/components/shared/doctor-avatar";
import { TableSkeleton } from "@/components/shared/table-skeleton";
import { PageHeader } from "@/components/shared/page-header";
import { toast } from "@/components/ui/toast";
import { getApiErrorMessage } from "@/lib/apiClient";
import { useState } from "react";

export default function AdminDoctorsPage() {
  const [page, setPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState("");
  const [status, setStatus] = useState("");
  const [query, setQuery] = useState<Record<string, string | number>>({ page: 1, limit: 10 });

  const { data, isLoading, refetch } = useAdminDoctors(query);
  const payload = data as { data?: Record<string, unknown>[]; meta?: { page: number; limit: number; total: number; totalPages: number } };
  const doctors = payload?.data ?? [];
  const meta = payload?.meta;
  const { mutate } = useUpdateUserStatus();

  const toggleBlock = (d: Record<string, unknown>) => {
    const user = d.user as Record<string, unknown> | undefined;
    if (!user?.id) return;
    const next = user.status === "BLOCKED" ? "ACTIVE" : "BLOCKED";
    mutate(
      { userId: String(user.id), status: next },
      {
        onSuccess: () => {
          toast.add({ title: `Doctor ${next === "BLOCKED" ? "blocked" : "unblocked"}`, type: "success" });
          refetch();
        },
        onError: (err) => toast.add({ title: "Failed", description: getApiErrorMessage(err, "Try again"), type: "error" }),
      },
    );
  };

  return (
    <div className="flex flex-col gap-6 p-4 md:p-6">
      <PageHeader title="Doctors" description="All doctor accounts with verification status." />
      <div className="flex flex-col gap-3 rounded-xl border p-4 md:flex-row">
        <Input placeholder="Search..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="md:max-w-xs" />
        <Select value={status} onChange={(e) => setStatus(e.target.value)} className="md:max-w-xs">
          <option value="">All statuses</option>
          <option value="PENDING">Pending</option>
          <option value="APPROVED">Approved</option>
          <option value="REJECTED">Rejected</option>
        </Select>
        <Button
          onClick={() => {
            setPage(1);
            setQuery({ page: 1, limit: 10, ...(searchTerm ? { searchTerm } : {}), ...(status ? { verificationStatus: status } : {}) });
          }}
        >
          Search
        </Button>
      </div>
      {isLoading && <TableSkeleton rows={6} />}
      {!isLoading && doctors.length === 0 && <EmptyState title="No doctors" />}
      <div className="grid gap-3">
        {!isLoading &&
          doctors.map((d) => {
            const user = d.user as Record<string, unknown> | undefined;
            return (
              <Card key={d.id as string}>
                <CardContent className="flex flex-col gap-2 py-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-center gap-3">
                    <DoctorAvatar
                      name={String(d.name)}
                      licenseNumber={d.licenseNumber as string | undefined}
                      email={d.email as string | undefined}
                      className="h-10 w-10"
                    />
                    <div>
                      <p className="font-medium">{String(d.name)}</p>
                      <p className="text-sm text-muted-foreground">{String(d.email)} · {String(d.specialization)}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <StatusBadge status={String(d.verificationStatus)} />
                    {user?.status ? <StatusBadge status={String(user.status)} /> : null}
                    <Button size="sm" variant="outline" onClick={() => toggleBlock(d)}>
                      {user?.status === "BLOCKED" ? "Unblock" : "Block"}
                    </Button>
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
