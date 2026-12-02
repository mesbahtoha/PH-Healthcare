"use client";

import { ProfileCard } from "@/components/modules/settings/profile-card";
import { PageHeader } from "@/components/shared/page-header";
import { useGetMe, useUpdateDoctorProfile } from "@/hooks";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/components/ui/toast";
import { getApiErrorMessage } from "@/lib/apiClient";
import { useState } from "react";

export default function DoctorProfilePage() {
  const { data } = useGetMe();
  const doctor = (data as { data?: { doctor?: Record<string, unknown> } })?.data?.doctor;
  const { mutate, isPending } = useUpdateDoctorProfile();
  const [form, setForm] = useState({ address: "", bio: "", consultationFee: "", contactNumber: "" });

  return (
    <div className="flex flex-col gap-6 p-4 md:p-6">
      <PageHeader title="Profile" description="Your public doctor profile and photo." />
      <ProfileCard />
      <Card>
        <CardHeader>
          <CardTitle>Professional details</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          <div className="grid gap-3 md:grid-cols-2">
            <Input
              placeholder={String(doctor?.address || "Address")}
              value={form.address}
              onChange={(e) => setForm((f) => ({ ...f, address: e.target.value }))}
            />
            <Input
              placeholder={String(doctor?.contactNumber || "Contact number")}
              value={form.contactNumber}
              onChange={(e) => setForm((f) => ({ ...f, contactNumber: e.target.value }))}
            />
            <Input
              placeholder={String(doctor?.consultationFee ?? "Consultation fee (BDT)")}
              type="number"
              min={0}
              value={form.consultationFee}
              onChange={(e) => setForm((f) => ({ ...f, consultationFee: e.target.value }))}
            />
          </div>
          <Textarea
            placeholder={String(doctor?.bio || "Bio")}
            value={form.bio}
            onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setForm((f) => ({ ...f, bio: e.target.value }))}
            rows={4}
          />
          <div>
            <Button
              disabled={isPending}
              onClick={() => {
                const payload: Record<string, unknown> = {};
                if (form.address) payload.address = form.address;
                if (form.bio) payload.bio = form.bio;
                if (form.contactNumber) payload.contactNumber = form.contactNumber;
                if (form.consultationFee) payload.consultationFee = Number(form.consultationFee);
                mutate(payload, {
                  onSuccess: () => {
                    toast.add({ title: "Profile updated", type: "success" });
                    setForm({ address: "", bio: "", consultationFee: "", contactNumber: "" });
                  },
                  onError: (err) =>
                    toast.add({ title: "Update failed", description: getApiErrorMessage(err, "Try again"), type: "error" }),
                });
              }}
            >
              {isPending ? "Saving..." : "Save changes"}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
