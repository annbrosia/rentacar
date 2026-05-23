import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "../../../api";
import { auth } from "../../../auth";

export type LoginRequest = {
  email: string;
  password: string;
  fingerprint?: string;
};
export type TokenResponse = {
  accessToken: string;
  expiresInSeconds: number;
};

export function useLogin() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (payload: LoginRequest) => {
      // SSDF [PW.1]: server sets httpOnly refresh token; client gets short-lived access token
      const { data } = await api.post<TokenResponse>("/auth/login", payload);
      return data;
    },
    onSuccess: (data) => {
      // SSDF [PS.2]: keep token in memory (not persistent) to reduce exposure
      auth.token = data.accessToken;
      // SSDF [RV.1]: refetch identity after auth;
      qc.invalidateQueries({ queryKey: ["me"] });
    },
  });
}
