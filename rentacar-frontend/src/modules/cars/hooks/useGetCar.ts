import { useQuery } from "@tanstack/react-query";
import { api } from "../../../api";
import type { CarDto } from "../../../types";

export function useGetCar(carId: string) {
  return useQuery({
    queryKey: ["car", carId],
    queryFn: async () => {
      const { data } = await api.get<CarDto>(`/cars/${carId}`);
      return data;
    },
  });
}
