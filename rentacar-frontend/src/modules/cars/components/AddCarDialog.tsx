import {
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
} from "@mui/material";
import { PrimaryButton, SecondaryButton } from "../../../components";
import { useEffect, useState } from "react";
import { useCreateCarMutation, type CreateCarRequest } from "../hooks";
import { useSnackbar } from "notistack";
import { useQueryClient } from "@tanstack/react-query";
import { AddCarForm } from "./AddCarForm";
import axios from "axios";
import type { ApiError } from "../../../types";

export interface AddCarDialogProps {
  open: boolean;
  onClose: () => void;
}

export const AddCarDialog: React.FC<AddCarDialogProps> = ({
  open,
  onClose,
}) => {
  const { enqueueSnackbar } = useSnackbar();
  const [formKey, setFormKey] = useState(0);
  const queryClient = useQueryClient();

  const createCarMutation = useCreateCarMutation({
    onSuccess: () => {
      // SSDF [RV.1]: predictable UX after success, no sensitive info in message
      onClose();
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

  useEffect(() => {
    if (!open) {
      setFormKey((prev) => prev + 1);
    }
  }, [open]);

  const handleSubmit = (values: CreateCarRequest) => {
    createCarMutation.mutate(values);
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>Add new car</DialogTitle>
      <DialogContent dividers>
        <AddCarForm key={formKey} onSubmit={handleSubmit} />
      </DialogContent>
      <DialogActions>
        <SecondaryButton
          onClick={onClose}
          disabled={createCarMutation.isPending}
        >
          Close
        </SecondaryButton>
        <PrimaryButton
          type="submit"
          form="add-car-form"
          disabled={createCarMutation.isPending}
        >
          Add
        </PrimaryButton>
      </DialogActions>
    </Dialog>
  );
};
