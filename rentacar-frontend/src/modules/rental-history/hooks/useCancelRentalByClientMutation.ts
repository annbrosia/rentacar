import {
  useMutation,
  type UseMutationOptions,
  type UseMutationResult,
} from "@tanstack/react-query";
import { api } from "../../../api";

export interface CancelRentalByClientRequest {
  rentalId: string;
}

export function useCancelRentalByClientMutation(
  options: UseMutationOptions<void, Error, CancelRentalByClientRequest> = {}
): UseMutationResult<void, Error, CancelRentalByClientRequest> {
  const { onSuccess, onError, ...rest } = options;

  return useMutation({
    mutationKey: ["cancel-rental-by-client"],
    mutationFn: async (cancelRentalRequest) => {
      const { data } = await api.post<void>(
        `/rentals/${cancelRentalRequest.rentalId}/client/cancel`
      );
      return data;
    },
    // SSDF [RV.1]: deterministic post-mutation action, minimal side effects
    onSuccess: (data, variables, onMutateResult, context) => {
      onSuccess?.(data, variables, onMutateResult, context);
    },
    onError: (error, variables, onMutationResult, context) => {
      onError?.(error, variables, onMutationResult, context);
    },
    ...rest,
  });
}
