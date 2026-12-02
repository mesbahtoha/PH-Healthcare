import apiClient from "@/lib/apiClient";
import type { MedicineInput } from "@/types";

export function createPrescription(payload: {
  appointmentId: string;
  findings: string;
  medicines: MedicineInput[];
}) {
  return apiClient("/prescription/create-prescription", {
    method: "POST",
    body: payload,
  });
}

export function getPrescription(appointmentId: string) {
  return apiClient(`/prescription/${appointmentId}`, { method: "GET" });
}
