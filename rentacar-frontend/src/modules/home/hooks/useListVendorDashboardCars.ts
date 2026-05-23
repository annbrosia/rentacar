import { useQuery } from "@tanstack/react-query";
import { api } from "../../../api";
import type { VendorCarDashboardDto } from "../../../types";

export function useListVendorDashboardCars() {
  return useQuery({
    queryKey: ["dashboard-cars"],
    queryFn: async () => {
      const { data } = await api.get<VendorCarDashboardDto[]>(
        "/cars/vendor/dashboard"
      );
      return data;
    },
    retry: false,
  });
}
