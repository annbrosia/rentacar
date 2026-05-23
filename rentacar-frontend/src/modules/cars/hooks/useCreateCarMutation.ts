import {
  useMutation,
  type UseMutationOptions,
  type UseMutationResult,
} from "@tanstack/react-query";
import type { CarDto, FuelType, Transmission } from "../../../types";
import { api } from "../../../api";

export interface CreateCarRequest {
  vin: string;
  plate: string;
  make: string;
  model: string;
  year: number;
  seats: number;
  transmission: Transmission;
  fuelType: FuelType;
  dailyRentalPrice: number;
  currentLocationId: string;
  imageUrl: string;
}

export function useCreateCarMutation(
  options: UseMutationOptions<CarDto, Error, CreateCarRequest> = {}
): UseMutationResult<CarDto, Error, CreateCarRequest> {
  const { onSuccess, onError, ...rest } = options;

  return useMutation({
    mutationKey: ["create-car"],
    mutationFn: async (createCarRequest) => {
      const { data } = await api.post<CarDto>("/cars", createCarRequest);
      return data;
    },
    // SSDF [RV.1]: deterministic post-mutation action, minimal side effects
    onSuccess: (rental, variables, onMutateResult, context) => {
      onSuccess?.(rental, variables, onMutateResult, context);
    },
    onError: (error, variables, onMutationResult, context) => {
      onError?.(error, variables, onMutationResult, context);
    },
    ...rest,
  });
}
