import { useState } from "react";
import { useCheckCarDeletionImpact, useDeleteCarMutation } from "../hooks";
import {
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  MenuItem,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { PrimaryButton, SecondaryButton } from "../../../components";
import { useQueryClient } from "@tanstack/react-query";

export interface DeleteCarDialogProps {
  open: boolean;
  carId: string | null;
  onClose: () => void;
}

export const DeleteCarDialog: React.FC<DeleteCarDialogProps> = ({
  open,
  carId,
  onClose,
}) => {
  if (!carId) {
    return null;
  }
  const { data: impact, isLoading } = useCheckCarDeletionImpact(carId);
  const [replacementCarId, setReplacementCarId] = useState<string>("");
  const [reason, setReason] = useState("");
  const queryClient = useQueryClient();

  const mutation = useDeleteCarMutation({
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["vendor-cars", 0, 10],
      });
      onClose();
    },
  });

  const needReplacement = !!impact?.needsReplacement;

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>Delete car</DialogTitle>
      <DialogContent dividers>
        {isLoading || !impact ? (
          <Typography variant="body2">Checking future bookings...</Typography>
        ) : needReplacement ? (
          <Stack spacing={2}>
            <Typography variant="body2" color="text.secondary">
              This car has {impact.affectedBookings} upcoming booking(s). You
              must select a replacement and provide a reason.
            </Typography>
            <TextField
              select
              label="Replacement car"
              size="small"
              value={replacementCarId}
              onChange={(e) => setReplacementCarId(e.target.value)}
              helperText="Only cars available for all affected dates are listed"
            >
              {impact.candidates.map((c) => (
                <MenuItem key={c.id} value={c.id}>
                  {c.make} {c.model}
                </MenuItem>
              ))}
            </TextField>
            <TextField
              label="Reason"
              size="small"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              multiline
              minRows={2}
            />
          </Stack>
        ) : (
          <Typography variant="body2">
            This car has no upcoming bookings. Do you want to delete it?
          </Typography>
        )}
      </DialogContent>
      <DialogActions>
        <SecondaryButton onClick={onClose}>Close</SecondaryButton>
        <PrimaryButton
          onClick={() =>
            mutation.mutate({
              carId: carId!,
              reason: needReplacement ? reason : undefined,
              replacementCarId: needReplacement ? replacementCarId : undefined,
            })
          }
          disabled={
            !carId || (needReplacement && (!replacementCarId || !reason))
          }
        >
          {needReplacement ? "Reassign & delete" : "Delete"}
        </PrimaryButton>
      </DialogActions>
    </Dialog>
  );
};
