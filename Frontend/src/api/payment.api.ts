import apiClient from "@/lib/apiClient";

export function getMyPayments(params?: Record<string, string | number>) {
  return apiClient("/payment/my-payments", { method: "GET", query: params });
}

export function getAllPayments(params?: Record<string, string | number>) {
  return apiClient("/payment/all-payments", { method: "GET", query: params });
}

export function getPaymentById(paymentId: string) {
  return apiClient(`/payment/${paymentId}`, { method: "GET" });
}
