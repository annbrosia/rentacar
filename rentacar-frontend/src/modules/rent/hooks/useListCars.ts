import { useQuery } from "@tanstack/react-query";
import { api } from "../../../api";
import { useAuthToken } from "../../../hooks";
import type { CarDisplayDto } from "../../../types";

export function useListCars(
  pickupLocationId: string,
  dropoffLocationId: string,
  pickupAt: string,
  dropoffAt: string
) {
  const token = useAuthToken();

  return useQuery({
    queryKey: [
      "cars",
      pickupLocationId,
      dropoffLocationId,
      pickupAt,
      dropoffAt,
    ],
    queryFn: async () => {
      const params = new URLSearchParams({
        pickupLocationId,
        pickupAt,
        dropoffAt,
      });
      const { data } = await api.get<CarDisplayDto[]>(
        `/cars/available?${params.toString()}`
      );
      return data;
    },
    enabled: !!token && !!pickupLocationId && !!pickupAt && !!dropoffAt,
    retry: false,
  });
}
