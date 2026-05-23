import { useQuery } from "@tanstack/react-query";
import { api } from "../../../api";
import { useAuthToken } from "../../../hooks";

// SSDF [PW.1]: data minimization - only expose non-sensitive fileds to UI
export type MeResponse = {
  id: string;
  email: string;
  fullName: string;
  roles: ("CLIENT" | "VENDOR" | "ADMIN")[];
};

export function useMe() {
  const token = useAuthToken();

  return useQuery({
    queryKey: ["me"],
    queryFn: async () => {
      const { data } = await api.get<MeResponse>("/me");
      return data;
    },
    enabled: !!token,
    retry: false, // SSDF [RV.1]: avoid retry storms on auth errors; only on 401 -> refresh interceptor
  });
}
