"use client";

import { ChangePasswordCard } from "@/components/modules/settings/change-password-card";
import { PageHeader } from "@/components/shared/page-header";

export default function DoctorSettingsPage() {
  return (
    <div className="flex flex-col gap-6 p-4 md:p-6">
      <PageHeader title="Settings" description="Password and security." />
      <ChangePasswordCard />
    </div>
  );
}
