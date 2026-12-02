"use client";

import { useAllSchedules } from "@/hooks";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { StatusBadge } from "@/components/shared/status-badge";
import { DataPagination } from "@/components/shared/data-pagination";
import { EmptyState } from "@/components/shared/empty-state";
import { TableSkeleton } from "@/components/shared/table-skeleton";
import { PageHeader } from "@/components/shared/page-header";
import { formatDateTime } from "@/utils";
import { useState } from "react";

export default function AdminSchedulesPage() {
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [query, setQuery] = useState<Record<string, string | number>>({ page: 1, limit: 10 });
  const { data, isLoading } = useAllSchedules(query);
  const payload = data as { data?: { data?: Record<string, unknown>[]; meta?: { page: number; limit: number; total: number; totalPages: number } } };
  const schedules = payload?.data?.data ?? [];
  const meta = payload?.data?.meta;

  return (
    <div className="flex flex-col gap-6 p-4 md:p-6">
      <PageHeader title="Schedules" description="Every schedule across all doctors." />
      <div className="flex flex-col gap-3 rounded-xl border p-4 md:flex-row">
        <Input placeholder="Search doctor name/email..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="md:max-w-xs" />
        <Select value={status} onChange={(e) => setStatus(e.target.value)} className="md:max-w-xs">
          <option value="">All statuses</option>
          <option value="DRAFT">Draft</option>
          <option value="PUBLISHED">Published</option>
        </Select>
        <Button
          onClick={() => {
            setPage(1);
            setQuery({ page: 1, limit: 10, ...(searchTerm ? { searchTerm } : {}), ...(status ? { status } : {}) });
          }}
        >
          Search
        </Button>
      </div>
      {isLoading && <TableSkeleton rows={6} />}
      {!isLoading && schedules.length === 0 && <EmptyState title="No schedules" />}
      <div className="grid gap-3">
        {!isLoading &&
          schedules.map((s) => (
            <Card key={s.id as string}>
              <CardContent className="flex flex-col gap-1 py-4">
                <div className="flex items-center gap-2">
                  <StatusBadge status={String(s.status)} />
                  <span className="text-xs text-muted-foreground">{String(s.availableSlots)}/{String(s.totalSlots)} open</span>
                </div>
                <p className="text-sm font-medium">{formatDateTime(s.startDateTime as string)} — {formatDateTime(s.endDateTime as string)}</p>
              </CardContent>
            </Card>
          ))}
      </div>
      <DataPagination meta={meta} onPage={(p) => { setPage(p); setQuery((q) => ({ ...q, page: p })); }} />
    </div>
  );
}
