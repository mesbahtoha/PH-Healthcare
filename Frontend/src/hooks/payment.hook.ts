import { getAllPayments, getMyPayments, getPaymentById } from "@/api";
import { useQuery } from "@tanstack/react-query";

export function useMyPayments(params: Record<string, string | number>) {
  return useQuery({
    queryKey: ["my-payments", params],
    queryFn: () => getMyPayments(params),
  });
}

export function useAllPayments(params: Record<string, string | number>) {
  return useQuery({
    queryKey: ["all-payments", params],
    queryFn: () => getAllPayments(params),
  });
}

export function usePaymentDetail(paymentId: string, enabled = true) {
  return useQuery({
    queryKey: ["payment", paymentId],
    queryFn: () => getPaymentById(paymentId),
    enabled: enabled && !!paymentId,
  });
}
