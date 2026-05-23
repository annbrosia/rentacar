import {
  useMutation,
  type UseMutationOptions,
  type UseMutationResult,
} from "@tanstack/react-query";
import { api } from "../../../api";

export interface CancelRentalByVendorRequest {
  rentalId: string;
}

export function useCancelRentalByVendorMutation(
  options: UseMutationOptions<void, Error, CancelRentalByVendorRequest> = {}
): UseMutationResult<void, Error, CancelRentalByVendorRequest> {
  const { onSuccess, onError, ...rest } = options;

  return useMutation({
    mutationKey: ["cancel-rental-by-vendor"],
    mutationFn: async (cancelRentalRequest) => {
      const { data } = await api.post<void>(
        `/rentals/${cancelRentalRequest.rentalId}/vendor/cancel`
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
