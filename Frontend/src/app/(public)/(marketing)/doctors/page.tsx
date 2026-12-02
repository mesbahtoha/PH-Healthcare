"use client";

import { usePublicDoctors } from "@/hooks";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { DataPagination } from "@/components/shared/data-pagination";
import { TableSkeleton } from "@/components/shared/table-skeleton";
import { EmptyState } from "@/components/shared/empty-state";
import { DoctorAvatar } from "@/components/shared/doctor-avatar";
import { getApiErrorMessage } from "@/lib/apiClient";
import { formatMoney } from "@/utils";
import Link from "next/link";
import { useState } from "react";

export default function DoctorsPage() {
  const [page, setPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState("");
  const [specialization, setSpecialization] = useState("");
  const [query, setQuery] = useState<Record<string, string | number>>({ page: 1, limit: 9 });

  const { data, isLoading, isError, error } = usePublicDoctors(query);
  const payload = data as { data?: Record<string, unknown>[]; meta?: { page: number; limit: number; total: number; totalPages: number } };
  const doctors = payload?.data ?? [];
  const meta = payload?.meta;

  const applyFilters = () => {
    setPage(1);
    setQuery({ page: 1, limit: 9, ...(searchTerm ? { searchTerm } : {}), ...(specialization ? { specialization } : {}) });
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      <h1 className="text-3xl font-bold tracking-tight">Find doctors</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        Browse all verified doctors. Check availability for today on each profile.
      </p>

      <div className="mt-6 flex flex-col gap-3 rounded-xl border p-4 md:flex-row">
        <Input
          placeholder="Search name, specialization..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="md:max-w-sm"
        />
        <Input
          placeholder="Specialization (e.g. Cardiology)"
          value={specialization}
          onChange={(e) => setSpecialization(e.target.value)}
          className="md:max-w-xs"
        />
        <Button onClick={applyFilters}>Search</Button>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {isLoading && <TableSkeleton rows={6} />}
        {!isLoading && isError && (
          <div className="col-span-full">
            <EmptyState
              title="Could not load doctors"
              description={getApiErrorMessage(
                error,
                "The API is unreachable. Check NEXT_PUBLIC_API_BASE_URL and make sure the backend is running.",
              )}
            />
          </div>
        )}
        {!isLoading && !isError && doctors.length === 0 && (
          <div className="col-span-full">
            <EmptyState title="No doctors found" description="Try a different search." />
          </div>
        )}
        {!isLoading &&
          !isError &&
          doctors.map((d) => (
            <Card key={d.id as string}>
              <CardHeader>
                <div className="flex items-center gap-3">
                  <DoctorAvatar
                    name={String(d.name)}
                    licenseNumber={d.licenseNumber as string | undefined}
                    className="h-14 w-14"
                  />
                  <div className="min-w-0">
                    <CardTitle className="truncate">{d.name as string}</CardTitle>
                    <p className="truncate text-sm text-muted-foreground">
                      {d.specialization as string}
                    </p>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="flex flex-col gap-2">
                <p className="text-sm text-muted-foreground">
                  {d.qualifications as string} · {String(d.experienceYears)} yrs
                </p>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">
                    {formatMoney(d.consultationFee as number | string)}
                  </span>
                  <Button size="sm" render={<Link href={`/doctors/${d.id}`} />} nativeButton={false}>
                    View profile
                  </Button>
                </div>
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
