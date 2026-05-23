import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "../../../api";
import { auth } from "../../../auth";

export function useLogout() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      await api.post<void>("/auth/logout");
    },
    onSuccess: () => {
      // SSDF [PW.1]: clear client-side token; server already revoked refresh tokens;
      auth.token = null;
      // SSDF [RV.1]: clear or invalidate caches that may contain sensitive data
      qc.clear();
    },
  });
}
