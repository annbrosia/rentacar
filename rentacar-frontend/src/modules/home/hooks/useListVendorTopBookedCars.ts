import { useQuery } from "@tanstack/react-query";
import { api } from "../../../api";
import type { VendorCarTopBookedDto } from "../../../types";

export function useListVendorTopBookedCars() {
  return useQuery({
    queryKey: ["dashboard-top-booked-cars"],
    queryFn: async () => {
      const { data } = await api.get<VendorCarTopBookedDto[]>(
        "/cars/vendor/dashboard/top-booked"
      );
      return data;
    },
    retry: false,
  });
}
