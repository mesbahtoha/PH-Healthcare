import apiClient from "@/lib/apiClient";

export function createSchedule(payload: {
  startDateTime: string;
  endDateTime: string;
  meetingLink: string;
}) {
  return apiClient("/schedule/create-schedule", {
    method: "POST",
    body: payload,
  });
}

export function getMySchedules(params?: Record<string, string | number>) {
  return apiClient("/schedule/my-schedules", { method: "GET", query: params });
}

export function getAllSchedules(params?: Record<string, string | number>) {
  return apiClient("/schedule/all-schedules", {
    method: "GET",
    query: params,
  });
}

export function getTodaysSchedules(params: Record<string, string | number>) {
  return apiClient("/schedule/todays-schedule", {
    method: "GET",
    query: params,
  });
}

export function updateSchedule(
  scheduleId: string,
  payload: Record<string, unknown>,
) {
  return apiClient(`/schedule/update-schedule/${scheduleId}`, {
    method: "PATCH",
    body: payload,
  });
}

export function publishSchedule(scheduleId: string) {
  return apiClient(`/schedule/publish-schedule/${scheduleId}`, {
    method: "PATCH",
  });
}

export function getScheduleById(scheduleId: string) {
  return apiClient(`/schedule/${scheduleId}`, { method: "GET" });
}

export function deleteSchedule(scheduleId: string) {
  return apiClient(`/schedule/${scheduleId}`, { method: "DELETE" });
}
