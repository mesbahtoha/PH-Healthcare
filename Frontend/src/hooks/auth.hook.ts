import {
  changePassword,
  createAdmin,
  forgotPassword,
  getMe,
  googleOAuth,
  resetPassword,
  resendDoctorOtp,
  resendPatientOtp,
  setPassword,
  userLogin,
  userLogout,
  userRegistration,
  verifyAccount,
} from "@/api";
import { clearAccessToken, setAccessToken } from "@/lib/apiClient";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

function persistTokens(res: unknown) {
  const data = (res as { data?: { accessToken?: string } })?.data;
  if (data?.accessToken) setAccessToken(data.accessToken);
}

export function useLogin() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: userLogin,
    onSuccess: (res) => {
      persistTokens(res);
      queryClient.invalidateQueries({ queryKey: ["user"] });
    },
  });
}

export function useVerifyAccount() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: verifyAccount,
    onSuccess: (res) => {
      persistTokens(res);
      queryClient.invalidateQueries({ queryKey: ["user"] });
    },
  });
}

export function useRegistration() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: userRegistration,
    onSuccess: (res) => {
      // When email verification is disabled the API returns tokens directly,
      // so registration signs the user in without an OTP step.
      persistTokens(res);
      queryClient.invalidateQueries({ queryKey: ["user"] });
    },
  });
}

export function useLogout() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: userLogout,
    onSuccess: () => {
      clearAccessToken();
      queryClient.removeQueries({ queryKey: ["user"] });
      queryClient.clear();
    },
    onError: () => {
      clearAccessToken();
      queryClient.removeQueries({ queryKey: ["user"] });
    },
  });
}

export function useGoogleOAuth() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: googleOAuth,
    onSuccess: (res) => {
      persistTokens(res);
      queryClient.invalidateQueries({ queryKey: ["user"] });
    },
  });
}

export function useForgotPassword() {
  return useMutation({ mutationFn: forgotPassword });
}

export function useResetPassword() {
  return useMutation({ mutationFn: resetPassword });
}

export function useChangePassword() {
  return useMutation({ mutationFn: changePassword });
}

export function useSetPassword() {
  return useMutation({ mutationFn: setPassword });
}

export function useResendPatientOtp() {
  return useMutation({ mutationFn: resendPatientOtp });
}

export function useResendDoctorOtp() {
  return useMutation({ mutationFn: resendDoctorOtp });
}

export function useCreateAdmin() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createAdmin,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admins"] });
    },
  });
}

export function useGetMe(enabled = true) {
  return useQuery({
    queryKey: ["user"],
    queryFn: getMe,
    retry: false,
    enabled,
    staleTime: 30_000,
  });
}
