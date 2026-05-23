import {
  useMutation,
  type UseMutationOptions,
  type UseMutationResult,
} from "@tanstack/react-query";
import { api } from "../../../api";

export interface DeleteCarRequest {
  carId: string;
  reason?: string;
  replacementCarId?: string;
}

export function useDeleteCarMutation(
  options: UseMutationOptions<void, Error, DeleteCarRequest> = {}
): UseMutationResult<void, Error, DeleteCarRequest> {
  const { onSuccess, onError, ...rest } = options;

  return useMutation({
    mutationKey: ["delete-car"],
    mutationFn: async (deleteCarRequest) => {
      await api.delete<void>(`cars/${deleteCarRequest.carId}`, {
        data: {
          reason: deleteCarRequest.reason,
          replacementCarId: deleteCarRequest.replacementCarId,
        },
      });
    },
    onSuccess: (data, variables, onMutateResult, context) => {
      onSuccess?.(data, variables, onMutateResult, context);
    },
    onError: (error, variables, onMutateResult, context) => {
      onError?.(error, variables, onMutateResult, context);
    },
    ...rest,
  });
}
