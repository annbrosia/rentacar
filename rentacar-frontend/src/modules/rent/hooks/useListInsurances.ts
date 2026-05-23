import { useQuery } from "@tanstack/react-query";
import { api } from "../../../api";
import { useAuthToken } from "../../../hooks";
import type { InsuranceDto } from "../../../types";

export function useListInsurances() {
  const token = useAuthToken();

  return useQuery({
    queryKey: ["insurances"],
    queryFn: async () => {
      const { data } = await api.get<InsuranceDto[]>("/insurances");
      return data;
    },
    enabled: !!token,
    retry: false,
  });
}
