import {
  approveDoctor,
  applyAsDoctor,
  getAllDoctorsAdmin,
  getAvailableDoctorsToday,
  getPublicDoctorProfile,
  getPublicDoctors,
  updateMyDoctorProfile,
  verifyDoctorAccount,
} from "@/api";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

export function useApplyAsDoctor() {
  return useMutation({ mutationFn: applyAsDoctor });
}

export function useVerifyDoctorAccount() {
  return useMutation({ mutationFn: verifyDoctorAccount });
}

export function useApproveDoctor() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: approveDoctor,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-doctors"] });
      queryClient.invalidateQueries({ queryKey: ["admin-analytics"] });
    },
  });
}

export function useAdminDoctors(params: Record<string, string | number>) {
  return useQuery({
    queryKey: ["admin-doctors", params],
    queryFn: () => getAllDoctorsAdmin(params),
  });
}

export function useUpdateDoctorProfile() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: updateMyDoctorProfile,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["user"] });
    },
  });
}

export function useAvailableDoctorsToday(
  params: Record<string, string | number>,
) {
  return useQuery({
    queryKey: ["available-doctors", params],
    queryFn: () => getAvailableDoctorsToday(params),
  });
}

export function usePublicDoctors(params: Record<string, string | number>) {
  return useQuery({
    queryKey: ["public-doctors", params],
    queryFn: () => getPublicDoctors(params),
  });
}

export function usePublicDoctorProfile(doctorId: string) {
  return useQuery({
    queryKey: ["public-doctor", doctorId],
    queryFn: () => getPublicDoctorProfile(doctorId),
    enabled: !!doctorId,
  });
}
