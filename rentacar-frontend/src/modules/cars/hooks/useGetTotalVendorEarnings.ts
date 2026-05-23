import { useQuery } from "@tanstack/react-query";
import { api } from "../../../api";

export function useGetTotalVendorEarnings() {
  return useQuery({
    queryKey: ["total-earnings"],
    queryFn: async () => {
      const { data } = await api.get<string>("/invoices/total-earnings");
      return data;
    },
  });
}
