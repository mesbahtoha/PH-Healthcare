import apiClient from "@/lib/apiClient";

export function getPatientAnalytics() {
  return apiClient("/analytics/patient-analytics", { method: "GET" });
}

export function getDoctorAnalytics() {
  return apiClient("/analytics/doctor-analytics", { method: "GET" });
}

export function getAdminAnalytics() {
  return apiClient("/analytics/admin-analytics", { method: "GET" });
}
