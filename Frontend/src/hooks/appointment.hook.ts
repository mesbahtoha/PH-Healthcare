import {
  bookAppointment,
  cancelAppointment,
  getAllAppointments,
  getAppointmentById,
  getDoctorAppointments,
  getMyAppointments,
  payAppointment,
  updateAppointmentStatus,
} from "@/api";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

export function useBookAppointment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: bookAppointment,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["my-appointments"] });
    },
  });
}

export function usePayAppointment() {
  return useMutation({ mutationFn: payAppointment });
}

export function useCancelAppointment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: cancelAppointment,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["my-appointments"] });
      queryClient.invalidateQueries({ queryKey: ["doctor-appointments"] });
      queryClient.invalidateQueries({ queryKey: ["all-appointments"] });
      queryClient.invalidateQueries({ queryKey: ["my-payments"] });
    },
  });
}

export function useUpdateAppointmentStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      appointmentId,
      status,
    }: {
      appointmentId: string;
      status: "ONGOING" | "COMPLETED";
    }) => updateAppointmentStatus(appointmentId, { status }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["doctor-appointments"] });
      queryClient.invalidateQueries({ queryKey: ["all-appointments"] });
    },
  });
}

export function useMyAppointments(params: Record<string, string | number>) {
  return useQuery({
    queryKey: ["my-appointments", params],
    queryFn: () => getMyAppointments(params),
  });
}

export function useDoctorAppointments(params: Record<string, string | number>) {
  return useQuery({
    queryKey: ["doctor-appointments", params],
    queryFn: () => getDoctorAppointments(params),
  });
}

export function useAllAppointments(params: Record<string, string | number>) {
  return useQuery({
    queryKey: ["all-appointments", params],
    queryFn: () => getAllAppointments(params),
  });
}

export function useAppointmentDetail(appointmentId: string, enabled = true) {
  return useQuery({
    queryKey: ["appointment", appointmentId],
    queryFn: () => getAppointmentById(appointmentId),
    enabled: enabled && !!appointmentId,
  });
}
