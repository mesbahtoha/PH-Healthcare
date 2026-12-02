import { createPrescription, getPrescription } from "@/api";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

export function useCreatePrescription() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createPrescription,
    onSuccess: (_d, v) => {
      queryClient.invalidateQueries({
        queryKey: ["prescription", v.appointmentId],
      });
      queryClient.invalidateQueries({ queryKey: ["doctor-appointments"] });
    },
  });
}

export function usePrescription(appointmentId: string, enabled = true) {
  return useQuery({
    queryKey: ["prescription", appointmentId],
    queryFn: () => getPrescription(appointmentId),
    enabled: enabled && !!appointmentId,
    retry: false,
  });
}
