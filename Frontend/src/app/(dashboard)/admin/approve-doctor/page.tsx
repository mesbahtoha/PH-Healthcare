"use client";

import { useAdminDoctors, useApproveDoctor } from "@/hooks";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { StatusBadge } from "@/components/shared/status-badge";
import { DataPagination } from "@/components/shared/data-pagination";
import { EmptyState } from "@/components/shared/empty-state";
import { TableSkeleton } from "@/components/shared/table-skeleton";
import { PageHeader } from "@/components/shared/page-header";
import { Dialog } from "@/components/ui/dialog";
import { toast } from "@/components/ui/toast";
import { getApiErrorMessage } from "@/lib/apiClient";
import { useState } from "react";

function ReviewDialog({
  doctor,
  onClose,
}: {
  doctor: Record<string, unknown> | null;
  onClose: () => void;
}) {
  const { mutate, isPending } = useApproveDoctor();
  const [reason, setReason] = useState("");

  if (!doctor) return null;
  const decide = (status: "APPROVED" | "REJECTED") => {
    if (status === "REJECTED" && !reason.trim()) {
      toast.add({ title: "Rejection reason required", type: "error" });
      return;
    }
    mutate(
      {
        doctorId: String(doctor.id),
        verificationStatus: status,
        rejectionReason: reason,
      },
      {
        onSuccess: () => {
          toast.add({ title: `Application ${status.toLowerCase()}`, type: "success" });
          onClose();
        },
        onError: (err) =>
          toast.add({ title: "Action failed", description: getApiErrorMessage(err, "Try again"), type: "error" }),
      },
    );
  };

  return (
    <Dialog open={!!doctor} onClose={onClose} className="max-w-2xl">
      <h3 className="text-lg font-semibold">{String(doctor.name)}</h3>
      <div className="mt-2 grid gap-1 text-sm">
        <p>Email: {String(doctor.email)}</p>
        <p>Specialization: {String(doctor.specialization)}</p>
        <p>License: {String(doctor.licenseNumber)}</p>
        <p>Qualifications: {String(doctor.qualifications)}</p>
        <p>Experience: {String(doctor.experienceYears)} years</p>
        {doctor.bio ? <p>Bio: {String(doctor.bio)}</p> : null}
        {doctor.resume ? (
          <a href={String(doctor.resume)} target="_blank" rel="noreferrer" className="text-primary underline">
            View resume
          </a>
        ) : null}
      </div>
      <div className="mt-4 flex flex-col gap-2">
        <Input
          placeholder="Rejection reason (required to reject)"
          value={reason}
          onChange={(e) => setReason(e.target.value)}
        />
        <div className="flex gap-2">
          <Button disabled={isPending} onClick={() => decide("APPROVED")}>
            Approve
          </Button>
          <Button disabled={isPending} variant="destructive" onClick={() => decide("REJECTED")}>
            Reject
          </Button>
        </div>
      </div>
    </Dialog>
  );
}

function DoctorList({ status }: { status: string }) {
  const [page, setPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState("");
  const [query, setQuery] = useState<Record<string, string | number>>({
    page: 1,
    limit: 10,
    verificationStatus: status,
  });
  const [selected, setSelected] = useState<Record<string, unknown> | null>(null);

  const { data, isLoading } = useAdminDoctors(query);
  const payload = data as { data?: { data?: Record<string, unknown>[]; meta?: { page: number; limit: number; total: number; totalPages: number } } };
  const doctors = payload?.data?.data ?? [];
  const meta = payload?.data?.meta;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-3 sm:flex-row">
        <Input
          placeholder="Search name, email, license..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="sm:max-w-xs"
        />
        <Button
          variant="outline"
          onClick={() => {
            setPage(1);
            setQuery({ page: 1, limit: 10, verificationStatus: status, ...(searchTerm ? { searchTerm } : {}) });
          }}
        >
          Search
        </Button>
      </div>
      {isLoading && <TableSkeleton rows={5} />}
      {!isLoading && doctors.length === 0 && (
        <EmptyState title={`No ${status.toLowerCase()} applications`} />
      )}
      <div className="grid gap-3">
        {!isLoading &&
          doctors.map((d) => (
            <Card key={d.id as string}>
              <CardContent className="flex flex-col gap-2 py-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="font-medium">{String(d.name)}</p>
                  <p className="text-sm text-muted-foreground">
                    {String(d.email)} · {String(d.specialization)} · {String(d.licenseNumber)}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <StatusBadge status={String(d.verificationStatus)} />
                  <Button size="sm" variant="outline" onClick={() => setSelected(d)}>
                    Review
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
      </div>
      <DataPagination meta={meta} onPage={(p) => { setPage(p); setQuery((q) => ({ ...q, page: p })); }} />
      {selected && <ReviewDialog doctor={selected} onClose={() => setSelected(null)} />}
    </div>
  );
}

export default function ApproveDoctorPage() {
  return (
    <div className="flex flex-col gap-6 p-4 md:p-6">
      <PageHeader title="Doctor approvals" description="Review applications, approve or reject with reason." />
      <Tabs defaultValue="PENDING">
        <TabsList>
          <TabsTrigger value="PENDING">Pending</TabsTrigger>
          <TabsTrigger value="APPROVED">Approved</TabsTrigger>
          <TabsTrigger value="REJECTED">Rejected</TabsTrigger>
        </TabsList>
        <TabsContent value="PENDING">
          <DoctorList status="PENDING" />
        </TabsContent>
        <TabsContent value="APPROVED">
          <DoctorList status="APPROVED" />
        </TabsContent>
        <TabsContent value="REJECTED">
          <DoctorList status="REJECTED" />
        </TabsContent>
      </Tabs>
    </div>
  );
}
