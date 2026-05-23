import { useMutation } from "@tanstack/react-query";
import { api } from "../../../api";

export type ForgotPasswordRequest = { email: string };

export function useForgotPassword() {
  return useMutation({
    mutationFn: async (payload: ForgotPasswordRequest) => {
      // SSDF [PW.4]: uniform 200 server-side to prevent enumeration
      await api.post("/auth/forgot", payload);
    },
  });
}
