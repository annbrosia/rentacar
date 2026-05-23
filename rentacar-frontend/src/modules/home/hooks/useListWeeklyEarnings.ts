import { useQuery } from "@tanstack/react-query";
import { api } from "../../../api";
import type { DailyEarningDto } from "../../../types";

export function useListWeeklyEarnings() {
  return useQuery({
    queryKey: ["dashboard-weekly-earnings"],
    queryFn: async () => {
      const { data } = await api.get<DailyEarningDto[]>(
        "/invoices/weekly-earnings"
      );
      return data;
    },
    retry: false,
  });
}
