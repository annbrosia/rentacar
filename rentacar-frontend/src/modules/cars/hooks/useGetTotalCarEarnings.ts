import { useQuery } from "@tanstack/react-query";
import { api } from "../../../api";

export function useGetTotalCarEarnings(carId: string) {
  return useQuery({
    queryKey: ["total-earnings-by-car", carId],
    queryFn: async () => {
      const { data } = await api.get<string>(
        `/invoices/total-earnings-by-car/${carId}`
      );
      return data;
    },
    enabled: !!carId,
  });
}
