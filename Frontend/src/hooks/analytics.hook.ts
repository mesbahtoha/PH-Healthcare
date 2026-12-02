import {
  getAdminAnalytics,
  getDoctorAnalytics,
  getPatientAnalytics,
} from "@/api";
import { useQuery } from "@tanstack/react-query";

export function usePatientAnalytics(enabled = true) {
  return useQuery({
    queryKey: ["patient-analytics"],
    queryFn: getPatientAnalytics,
    enabled,
  });
}

export function useDoctorAnalytics(enabled = true) {
  return useQuery({
    queryKey: ["doctor-analytics"],
    queryFn: getDoctorAnalytics,
    enabled,
  });
}

export function useAdminAnalytics(enabled = true) {
  return useQuery({
    queryKey: ["admin-analytics"],
    queryFn: getAdminAnalytics,
    enabled,
  });
}
