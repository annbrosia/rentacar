import { useRef } from "react";

import { Box, Paper, Stack, Typography } from "@mui/material";
import { PrimaryButton, SecondaryButton } from "../../../../components";
import { AddCarForm, type AddCarFormRef } from "../../../cars/components";
import { useQueryClient } from "@tanstack/react-query";
import {
  useCreateCarMutation,
  type CreateCarRequest,
} from "../../../cars/hooks";
import { useSnackbar } from "notistack";
import axios from "axios";
import type { ApiError } from "../../../../types";

export const QuickAddCarCard: React.FC = () => {
  const { enqueueSnackbar } = useSnackbar();
  const formRef = useRef<AddCarFormRef>(null);

  const queryClient = useQueryClient();

  const createCarMutation = useCreateCarMutation({
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["vendor-cars"] });
      enqueueSnackbar("Car created successfully! View it in your car list.", {
        variant: "success",
      });
    },
    onError: (err) => {
      if (axios.isAxiosError(err)) {
        const apiError = err.response?.data as ApiError | undefined;

        if (err.response?.status === 400 && apiError?.error) {
          enqueueSnackbar(apiError.error, { variant: "warning" });
          return;
        }
      }

      enqueueSnackbar("Failed to create car. Please try again.", {
        variant: "error",
      });
    },
  });

  const handleSubmit = (values: CreateCarRequest) => {
    createCarMutation.mutate(values);
  };

  const handleReset = () => {
    formRef.current?.reset();
  };

  return (
    <Paper
      elevation={2}
      sx={{
        width: "100%",
        borderRadius: 4,
        overflow: "hidden",
      }}
    >
      <Box sx={{ p: { xs: 3, sm: 5 } }}>
        <Typography variant="h6" fontWeight={800} gutterBottom>
          Add car
        </Typography>

        <AddCarForm ref={formRef} onSubmit={handleSubmit} />
        <Stack direction="row" justifyContent="flex-end" spacing={1} mt={3}>
          <SecondaryButton
            onClick={handleReset}
            disabled={createCarMutation.isPending}
          >
            Reset
          </SecondaryButton>
          <PrimaryButton
            type="submit"
            form="add-car-form"
            disabled={createCarMutation.isPending}
          >
            Add car
          </PrimaryButton>
        </Stack>
      </Box>
    </Paper>
  );
};
