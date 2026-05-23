import { useMutation } from "@tanstack/react-query";
import { api } from "../../../api";

export type ResetPasswordRequest = { token: string; newPassword: string };

export function useResetPassword() {
  return useMutation({
    mutationFn: async (payload: ResetPasswordRequest) => {
      // SSDF [PW.1]: one-time token verified server-side; client sends minimal data
      await api.post("/auth/reset", payload);
    },
  });
}
