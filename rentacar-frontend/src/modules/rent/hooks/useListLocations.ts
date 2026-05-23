import { useQuery } from "@tanstack/react-query";
import { api } from "../../../api";
import { useAuthToken } from "../../../hooks";
import type { LocationDto } from "../../../types";

export function useListLocations() {
  const token = useAuthToken();

  return useQuery({
    queryKey: ["locations"],
    queryFn: async () => {
      const { data } = await api.get<LocationDto[]>("/locations");
      return data;
    },
    enabled: !!token,
    retry: false,
  });
}
