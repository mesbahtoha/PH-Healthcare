"use client";

import { useMyPayments } from "@/hooks";
import { Card, CardContent } from "@/components/ui/card";
import { StatusBadge } from "@/components/shared/status-badge";
import { DataPagination } from "@/components/shared/data-pagination";
import { EmptyState } from "@/components/shared/empty-state";
import { TableSkeleton } from "@/components/shared/table-skeleton";
import { PageHeader } from "@/components/shared/page-header";
import { FEATURES } from "@/lib/features";
import { formatDateTime, formatMoney } from "@/utils";
import { useState } from "react";

export default function PatientPaymentsPage() {
  const [query, setQuery] = useState<Record<string, string | number>>({ page: 1, limit: 10 });
  const { data, isLoading } = useMyPayments(query);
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
      <PageHeader title="Payments" description="bKash payments, refunds and failures." />
      {isLoading && <TableSkeleton rows={5} />}
      {!isLoading && payments.length === 0 && (
        <EmptyState title="No payments" description="Payments appear here after booking." />
      )}
      <div className="grid gap-3">
        {!isLoading &&
          payments.map((p) => {
            const pay = p as Record<string, unknown>;
            const appt = pay.appointment as Record<string, unknown> | undefined;
            return (
              <Card key={pay.id as string}>
                <CardContent className="flex flex-col gap-2 py-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="text-sm">
                    <p className="font-medium">{formatMoney(pay.amount as number | string)}</p>
                    <p className="text-muted-foreground">{formatDateTime(pay.createdAt as string)}</p>
                    {appt ? <p className="text-xs text-muted-foreground">Appointment: {String(appt.id).slice(0, 8)}</p> : null}
                  </div>
                  <StatusBadge status={String(pay.status)} />
                </CardContent>
              </Card>
            );
          })}
      </div>
      <DataPagination meta={meta} onPage={(page) => setQuery((q) => ({ ...q, page }))} />
    </div>
  );
}
