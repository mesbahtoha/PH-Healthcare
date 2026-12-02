"use client";

import { ChangePasswordCard } from "@/components/modules/settings/change-password-card";
import { ProfileCard } from "@/components/modules/settings/profile-card";
import { PageHeader } from "@/components/shared/page-header";

export default function AdminSettingsPage() {
  return (
    <div className="flex flex-col gap-6 p-4 md:p-6">
      <PageHeader title="Settings" description="Your profile and security." />
      <ProfileCard />
      <ChangePasswordCard />
    </div>
  );
}
