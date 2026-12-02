import apiClient from "@/lib/apiClient";
import type {
  LoginPayload,
  RegistrationPayload,
  VerifyAccountPayload,
} from "@/types";

export function userLogin(payload: LoginPayload) {
  return apiClient("/auth/login", { method: "POST", body: payload });
}

export function verifyAccount(payload: VerifyAccountPayload) {
  return apiClient("/auth/verify-email", { method: "POST", body: payload });
}

export function userRegistration(payload: RegistrationPayload) {
  return apiClient("/auth/register", { method: "POST", body: payload });
}

export function userLogout() {
  return apiClient("/auth/logout", { method: "POST" });
}

export function getMe() {
  return apiClient("/auth/me");
}

export function googleOAuth(payload: { idToken: string }) {
  return apiClient("/auth/google", { method: "POST", body: payload });
}

export function forgotPassword(payload: { email: string }) {
  return apiClient("/auth/forgot-password", { method: "POST", body: payload });
}

export function resetPassword(payload: {
  email: string;
  otp: string;
  newPassword: string;
}) {
  return apiClient("/auth/reset-password", { method: "POST", body: payload });
}

export function changePassword(payload: {
  currentPassword: string;
  newPassword: string;
}) {
  return apiClient("/auth/change-password", { method: "POST", body: payload });
}

export function setPassword(payload: { newPassword: string }) {
  return apiClient("/auth/set-password", { method: "POST", body: payload });
}

export function resendPatientOtp(payload: { email: string }) {
  return apiClient("/auth/resend-patient-otp", {
    method: "POST",
    body: payload,
  });
}

export function resendDoctorOtp(payload: { email: string }) {
  return apiClient("/auth/resend-doctor-otp", {
    method: "POST",
    body: payload,
  });
}

export function createAdmin(payload: {
  name: string;
  email: string;
  role: "ADMIN" | "SUPER_ADMIN";
  personalEmail?: string;
}) {
  return apiClient("/auth/create-admin", { method: "POST", body: payload });
}
