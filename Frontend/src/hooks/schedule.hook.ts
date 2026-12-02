import {
  createSchedule,
  deleteSchedule,
  getAllSchedules,
  getMySchedules,
  getScheduleById,
  getTodaysSchedules,
  publishSchedule,
  updateSchedule,
} from "@/api";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

export function useCreateSchedule() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createSchedule,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["my-schedules"] });
      queryClient.invalidateQueries({ queryKey: ["doctor-analytics"] });
    },
  });
}

export function useMySchedules(params: Record<string, string | number>) {
  return useQuery({
    queryKey: ["my-schedules", params],
    queryFn: () => getMySchedules(params),
  });
}

export function useAllSchedules(params: Record<string, string | number>) {
  return useQuery({
    queryKey: ["all-schedules", params],
    queryFn: () => getAllSchedules(params),
  });
}

export function useTodaysSchedules(
  params: Record<string, string | number>,
  enabled = true,
) {
  return useQuery({
    queryKey: ["todays-schedules", params],
    queryFn: () => getTodaysSchedules(params),
    enabled: enabled && !!params.doctorId,
  });
}

export function useScheduleDetail(scheduleId: string, enabled = true) {
  return useQuery({
    queryKey: ["schedule", scheduleId],
    queryFn: () => getScheduleById(scheduleId),
    enabled: enabled && !!scheduleId,
  });
}

export function useUpdateSchedule() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      scheduleId,
      payload,
    }: {
      scheduleId: string;
      payload: Record<string, unknown>;
    }) => updateSchedule(scheduleId, payload),
    onSuccess: (_d, v) => {
      queryClient.invalidateQueries({ queryKey: ["my-schedules"] });
      queryClient.invalidateQueries({ queryKey: ["schedule", v.scheduleId] });
    },
  });
}

export function usePublishSchedule() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: publishSchedule,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["my-schedules"] });
    },
  });
}

export function useDeleteSchedule() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteSchedule,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["my-schedules"] });
    },
  });
}
