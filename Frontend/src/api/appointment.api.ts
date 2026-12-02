import apiClient from "@/lib/apiClient";

export function bookAppointment(payload: { scheduleId: string }) {
  return apiClient("/appointment/book-appointment", {
    method: "POST",
    body: payload,
  });
}

export function payAppointment(payload: { appointmentId: string }) {
  return apiClient("/appointment/pay-appointment", {
    method: "POST",
    body: payload,
  });
}

export function cancelAppointment(payload: { appointmentId: string }) {
  return apiClient("/appointment/cancel-appointment", {
    method: "POST",
    body: payload,
  });
}

export function updateAppointmentStatus(
  appointmentId: string,
  payload: { status: "ONGOING" | "COMPLETED" },
) {
  return apiClient(`/appointment/update-status/${appointmentId}`, {
    method: "PATCH",
    body: payload,
  });
}

export function getMyAppointments(params?: Record<string, string | number>) {
  return apiClient("/appointment/my-appointments", {
    method: "GET",
    query: params,
  });
}

export function getDoctorAppointments(
  params?: Record<string, string | number>,
) {
  return apiClient("/appointment/doctor-appointments", {
    method: "GET",
    query: params,
  });
}

export function getAllAppointments(params?: Record<string, string | number>) {
  return apiClient("/appointment/all-appointments", {
    method: "GET",
    query: params,
  });
}

export function getAppointmentById(appointmentId: string) {
  return apiClient(`/appointment/${appointmentId}`, { method: "GET" });
}
