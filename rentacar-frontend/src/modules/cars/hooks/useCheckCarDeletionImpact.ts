import { useQuery } from "@tanstack/react-query";
import { api } from "../../../api";
import type { CarDeletionImpactDto } from "../../../types";

export function useCheckCarDeletionImpact(carId: string) {
  return useQuery({
    queryKey: ["check-deletion-impact", carId],
    queryFn: async () => {
      const { data } = await api.get<CarDeletionImpactDto>(
        `/cars/${carId}/check-deletion-impact`
      );
      return data;
    },
    enabled: !!carId,
  });
}
