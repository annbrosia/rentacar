import { useQuery } from "@tanstack/react-query";
import { api } from "../../../api";
import type { PageResponse, RentalDto } from "../../../types";

export function useListRentalHistory(page: number, size: number) {
  return useQuery({
    queryKey: ["rentals", page, size],
    queryFn: async () => {
      const { data } = await api.get<PageResponse<RentalDto>>(
        `/rentals?page=${page}&size=${size}&sort=pickupAt,desc`
      );
      return data;
    },
  });
}
