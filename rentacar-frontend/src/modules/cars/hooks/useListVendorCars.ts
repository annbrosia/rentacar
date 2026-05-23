import { useQuery } from "@tanstack/react-query";
import { api } from "../../../api";
import type { CarDto, PageResponse } from "../../../types";

export function useListVendorCars(page: number, size: number) {
  return useQuery({
    queryKey: ["vendor-cars", page, size],
    queryFn: async () => {
      const { data } = await api.get<PageResponse<CarDto>>(
        `/cars/vendor?page=${page}&size=${size}&sort=createdAt,desc`
      );
      return data;
    },
  });
}
