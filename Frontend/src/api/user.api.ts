import apiClient from "@/lib/apiClient";

export function uploadProfileImage(file: File) {
  const formData = new FormData();
  formData.append("profileImage", file);
  return apiClient("/user/profile-image", { method: "PATCH", body: formData });
}

export function updateMyProfile(payload: { name?: string }) {
  return apiClient("/user/me", { method: "PATCH", body: payload });
}

export function getAllPatients(params?: Record<string, string | number>) {
  return apiClient("/user/patients", { method: "GET", query: params });
}

export function getAllAdmins(params?: Record<string, string | number>) {
  return apiClient("/user/admins", { method: "GET", query: params });
}

export function updateUserStatus(
  userId: string,
  payload: { status: "ACTIVE" | "BLOCKED" },
) {
  return apiClient(`/user/${userId}/status`, { method: "PATCH", body: payload });
}
