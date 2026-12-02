"use client";

import { usePatients, useUpdateUserStatus } from "@/hooks";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { StatusBadge } from "@/components/shared/status-badge";
import { DataPagination } from "@/components/shared/data-pagination";
import { EmptyState } from "@/components/shared/empty-state";
import { TableSkeleton } from "@/components/shared/table-skeleton";
import { PageHeader } from "@/components/shared/page-header";
import { toast } from "@/components/ui/toast";
import { getApiErrorMessage } from "@/lib/apiClient";
import { useState } from "react";

export default function AdminPatientsPage() {
  const [page, setPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState("");
  const [query, setQuery] = useState<Record<string, string | number>>({ page: 1, limit: 10 });
  const { data, isLoading, refetch } = usePatients(query);
  const payload = data as { data?: { data?: Record<string, unknown>[]; meta?: { page: number; limit: number; total: number; totalPages: number } } };
  const patients = payload?.data?.data ?? [];
  const meta = payload?.data?.meta;
  const { mutate } = useUpdateUserStatus();

  return (
    <div className="flex flex-col gap-6 p-4 md:p-6">
      <PageHeader title="Patients" description="Block or unblock patient accounts." />
      <div className="flex flex-col gap-3 rounded-xl border p-4 sm:flex-row">
        <Input placeholder="Search name or email..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="sm:max-w-xs" />
        <Button
          onClick={() => {
            setPage(1);
            setQuery({ page: 1, limit: 10, ...(searchTerm ? { searchTerm } : {}) });
          }}
        >
          Search
        </Button>
      </div>
      {isLoading && <TableSkeleton rows={6} />}
      {!isLoading && patients.length === 0 && <EmptyState title="No patients" />}
      <div className="grid gap-3">
        {!isLoading &&
          patients.map((p) => {
            const user = p.user as Record<string, unknown> | undefined;
            return (
              <Card key={p.id as string}>
                <CardContent className="flex flex-col gap-2 py-4 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="font-medium">{String(p.name)}</p>
                    <p className="text-sm text-muted-foreground">{String(p.email)}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    {user?.status ? <StatusBadge status={String(user.status)} /> : null}
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        if (!user?.id) return;
                        const next = user.status === "BLOCKED" ? "ACTIVE" : "BLOCKED";
                        mutate(
                          { userId: String(user.id), status: next },
                          {
                            onSuccess: () => {
                              toast.add({ title: `Patient ${next === "BLOCKED" ? "blocked" : "unblocked"}`, type: "success" });
                              refetch();
                            },
                            onError: (err) => toast.add({ title: "Failed", description: getApiErrorMessage(err, "Try again"), type: "error" }),
                          },
                        );
                      }}
                    >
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
