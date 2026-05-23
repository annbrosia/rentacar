import { useQuery } from "@tanstack/react-query";
import { api } from "../../../api";
import type { PageResponse, RentalDto } from "../../../types";

export function useListCarRentals(page: number, size: number, carId: string) {
  return useQuery({
    queryKey: ["car-rentals", page, size, carId],
    queryFn: async () => {
      const { data } = await api.get<PageResponse<RentalDto>>(
        `/rentals/cars/${carId}?page=${page}&size=${size}&sort=pickupAt,desc`
      );
      return data;
    },
    enabled: !!carId,
  });
}
