"use client";

import { useAvailableDoctorsToday } from "@/hooks";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { DataPagination } from "@/components/shared/data-pagination";
import { EmptyState } from "@/components/shared/empty-state";
import { TableSkeleton } from "@/components/shared/table-skeleton";
import { PageHeader } from "@/components/shared/page-header";
import { formatMoney } from "@/utils";
import Link from "next/link";
import { useState } from "react";

export default function PatientDoctorsPage() {
  const [page, setPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState("");
  const [query, setQuery] = useState<Record<string, string | number>>({ page: 1, limit: 9 });

  const { data, isLoading } = useAvailableDoctorsToday(query);
  const payload = data as { data?: { data?: Record<string, unknown>[]; meta?: { page: number; limit: number; total: number; totalPages: number } } };
  const doctors = payload?.data?.data ?? [];
  const meta = payload?.data?.meta;

  return (
    <div className="flex flex-col gap-6 p-4 md:p-6">
      <PageHeader title="Available today" description="Doctors with open slots right now." />
      <div className="flex flex-col gap-3 rounded-xl border p-4 sm:flex-row">
        <Input
          placeholder="Search name or specialization..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="sm:max-w-sm"
        />
        <Button
          onClick={() => {
            setPage(1);
            setQuery({ page: 1, limit: 9, ...(searchTerm ? { searchTerm } : {}) });
          }}
        >
          Search
        </Button>
      </div>

      {isLoading && <TableSkeleton rows={6} />}
      {!isLoading && doctors.length === 0 && (
        <EmptyState title="No doctors available" description="Try again later — schedules open and close throughout the day." />
      )}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {!isLoading &&
          doctors.map((d) => (
            <Card key={d.id as string}>
              <CardHeader>
                <CardTitle>{d.name as string}</CardTitle>
                <p className="text-sm text-muted-foreground">{d.specialization as string}</p>
              </CardHeader>
              <CardContent className="flex flex-col gap-2">
                <p className="text-sm">Fee: {formatMoney(d.consultationFee as number | string)}</p>
                <Button size="sm" render={<Link href={`/patient/doctors/${d.id}`} />} nativeButton={false}>
                  View & book
                </Button>
              </CardContent>
            </Card>
          ))}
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
