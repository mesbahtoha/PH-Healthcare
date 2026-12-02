"use client";

import { ProfileCard } from "@/components/modules/settings/profile-card";
import { PageHeader } from "@/components/shared/page-header";

export default function PatientProfilePage() {
  return (
    <div className="flex flex-col gap-6 p-4 md:p-6">
      <PageHeader title="Profile" description="Your personal info and photo." />
      <ProfileCard />
    </div>
  );
}
