import apiClient from "@/lib/apiClient";
import type { DoctorApplicationData } from "@/types";

export function applyAsDoctor(payload: {
  data: DoctorApplicationData;
  resume: File;
  additionalFiles?: File[];
}) {
  const formData = new FormData();
  formData.append("data", JSON.stringify(payload.data));
  formData.append("resume", payload.resume);
  for (const f of payload.additionalFiles ?? []) {
    formData.append("additionalFiles", f);
  }
  return apiClient("/doctor/apply-as-doctor", {
    method: "POST",
    body: formData,
  });
}

export function verifyDoctorAccount(payload: { email: string; otp: string }) {
  return apiClient("/doctor/apply-as-doctor/verify-email", {
    method: "POST",
    body: payload,
  });
}

export function approveDoctor(payload: {
  doctorId: string;
  verificationStatus: "APPROVED" | "REJECTED";
  rejectionReason?: string;
}) {
  return apiClient("/doctor/approve-doctor", { method: "POST", body: payload });
}

export function getAllDoctorsAdmin(params?: Record<string, string | number>) {
  return apiClient("/doctor/all-doctors", { method: "GET", query: params });
}

export function updateMyDoctorProfile(payload: Record<string, unknown>) {
  return apiClient("/doctor/update-my-profile", {
    method: "PATCH",
    body: payload,
  });
}

export function getAvailableDoctorsToday(
  params?: Record<string, string | number>,
) {
  return apiClient("/doctor/public/available-today", {
    method: "GET",
    query: params,
  });
}

export function getPublicDoctors(params?: Record<string, string | number>) {
  return apiClient("/doctor/public/all-doctors", {
    method: "GET",
    query: params,
  });
}

export function getPublicDoctorProfile(doctorId: string) {
  return apiClient(`/doctor/public/${doctorId}`, { method: "GET" });
}
