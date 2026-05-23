import {
  useMutation,
  type UseMutationOptions,
  type UseMutationResult,
} from "@tanstack/react-query";
import type { RentalDto } from "../../../types";
import { api } from "../../../api";

export interface CreateRentalRequest {
  pickupLocationId: string;
  dropoffLocationId: string;
  carId: string;
  pickupAt: string;
  dropoffAt: string;
  insuranceId: string;
}

export function useCreateRentalMutation(
  options: UseMutationOptions<RentalDto, Error, CreateRentalRequest> = {}
): UseMutationResult<RentalDto, Error, CreateRentalRequest> {
  const { onSuccess, onError, ...rest } = options;

  return useMutation({
    mutationKey: ["create-rental"],
    mutationFn: async (createRentalRequest) => {
      const { data } = await api.post<RentalDto>(
        "/rentals",
        createRentalRequest
      );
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
