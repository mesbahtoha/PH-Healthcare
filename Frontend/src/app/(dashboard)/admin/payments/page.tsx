"use client";

import { useAllPayments } from "@/hooks";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { StatusBadge } from "@/components/shared/status-badge";
import { DataPagination } from "@/components/shared/data-pagination";
import { EmptyState } from "@/components/shared/empty-state";
import { TableSkeleton } from "@/components/shared/table-skeleton";
import { PageHeader } from "@/components/shared/page-header";
import { FEATURES } from "@/lib/features";
import { formatDateTime, formatMoney } from "@/utils";
import { useState } from "react";

export default function AdminPaymentsPage() {
  const [status, setStatus] = useState("");
  const [patientEmail, setPatientEmail] = useState("");
  const [query, setQuery] = useState<Record<string, string | number>>({ page: 1, limit: 10 });
  const { data, isLoading } = useAllPayments(query);
  const payload = data as { data?: Record<string, unknown>[]; meta?: { page: number; limit: number; total: number; totalPages: number } };
  const payments = payload?.data ?? [];
  const meta = payload?.meta;

  if (!FEATURES.payments) {
    return (
      <div className="flex flex-col gap-6 p-4 md:p-6">
        <PageHeader title="Payments" description="Payments are currently disabled." />
        <EmptyState
          title="Payments are disabled"
          description="Booking is free right now. This section will be enabled later."
        />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6 p-4 md:p-6">
      <PageHeader title="Payments" description="All bKash payment records." />
      <div className="flex flex-col gap-3 rounded-xl border p-4 md:flex-row">
        <Input placeholder="Patient email..." value={patientEmail} onChange={(e) => setPatientEmail(e.target.value)} className="md:max-w-xs" />
        <Select value={status} onChange={(e) => setStatus(e.target.value)} className="md:max-w-xs">
          <option value="">All statuses</option>
          <option value="PAID">Paid</option>
          <option value="UNPAID">Unpaid</option>
          <option value="FAILED">Failed</option>
          <option value="CANCELLED">Cancelled</option>
          <option value="REFUNDED">Refunded</option>
        </Select>
        <Button
          onClick={() => {
            setQuery({ page: 1, limit: 10, ...(status ? { status } : {}), ...(patientEmail ? { patientEmail } : {}) });
          }}
        >
          Search
        </Button>
      </div>
      {isLoading && <TableSkeleton rows={6} />}
      {!isLoading && payments.length === 0 && <EmptyState title="No payments" />}
      <div className="grid gap-3">
        {!isLoading &&
          payments.map((p) => {
            const pay = p as Record<string, unknown>;
            return (
              <Card key={pay.id as string}>
                <CardContent className="flex flex-col gap-1 py-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="text-sm">
                    <p className="font-medium">{formatMoney(pay.amount as number | string)}</p>
                    <p className="text-muted-foreground">{formatDateTime(pay.createdAt as string)}</p>
                  </div>
                  <StatusBadge status={String(pay.status)} />
                </CardContent>
              </Card>
            );
          })}
      </div>
      <DataPagination meta={meta} onPage={(p) => setQuery((q) => ({ ...q, page: p }))} />
    </div>
  );
}
