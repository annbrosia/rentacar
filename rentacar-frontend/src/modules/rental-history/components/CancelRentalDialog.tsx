import dayjs from "dayjs";
import { useAccountRole } from "../../authentication/hooks";
import {
  useCancelRentalByClientMutation,
  useCancelRentalByVendorMutation,
} from "../hooks";
import {
  Alert,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Stack,
  Typography,
} from "@mui/material";
import { PrimaryButton, SecondaryButton } from "../../../components";
import { useQueryClient } from "@tanstack/react-query";
import { useParams } from "react-router-dom";

export interface CancelRentalDialogProps {
  open: boolean;
  onClose: () => void;
  rentalId: string;
  pickupAtIso: string;
}

export const CancelRentalDialog: React.FC<CancelRentalDialogProps> = ({
  open,
  onClose,
  rentalId,
  pickupAtIso,
}) => {
  const { isLoading: isLoadingRole, isClient } = useAccountRole();
  const { carId } = useParams<{ carId: string }>();

  const hoursLeft = Math.max(0, dayjs(pickupAtIso).diff(dayjs(), "hour", true));
  const feeApplies = hoursLeft < 72;
  const pickupFormatted = dayjs(pickupAtIso).format("DD MMM YYYY, HH:mm");
  const queryClient = useQueryClient();

  const clientCancel = useCancelRentalByClientMutation({
    onSuccess: () => {
      onClose();
      queryClient.invalidateQueries({ queryKey: ["rentals", 0, 10] });
    },
  });

  const vendorCancel = useCancelRentalByVendorMutation({
    onSuccess: () => {
      onClose();
      queryClient.invalidateQueries({
        queryKey: ["car-rentals", 0, 10, carId],
      });
    },
  });

  const isLoading = clientCancel.isPending || vendorCancel.isPending;

  const onConfirm = () => {
    if (!isLoadingRole && isClient) {
      clientCancel.mutate({ rentalId });
    } else {
      vendorCancel.mutate({ rentalId });
    }
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>Cancel Rental</DialogTitle>

      <DialogContent dividers>
        <Stack spacing={2}>
          <Typography variant="body2">
            Pickup: <strong>{pickupFormatted}</strong>
          </Typography>

          {isClient ? (
            <>
              {/* SSDF [RV.1]: clear, non-sensitive wording */}
              <Typography variant="body2">
                You can cancel your booking at any time. If you cancel{" "}
                <strong>within 72 hours before pickup</strong>, a cancellation
                fee will be charged according to policy.
              </Typography>

              {feeApplies ? (
                <Alert severity="warning" variant="outlined">
                  Cancellation is <strong>within 72h</strong>. A fee will be
                  charged.
                </Alert>
              ) : (
                <Alert severity="success" variant="outlined">
                  Cancellation is <strong>more than 72h</strong> before pickup.
                  No fee will be charged.
                </Alert>
              )}
            </>
          ) : (
            <>
              <Typography variant="body2">
                You’re about to cancel this rental on behalf of the client. This
                will notify the client that the booking was cancelled.
              </Typography>
              <Alert severity="info" variant="outlined">
                Make sure you have followed your vendor policy for
                cancellations.
              </Alert>
            </>
          )}
        </Stack>
      </DialogContent>

      <DialogActions>
        <SecondaryButton onClick={onClose} disabled={isLoading}>
          Close
        </SecondaryButton>
        <PrimaryButton onClick={onConfirm} disabled={isLoading}>
          {isClient ? "Cancel booking" : "Confirm cancel"}
        </PrimaryButton>
      </DialogActions>
    </Dialog>
  );
};
