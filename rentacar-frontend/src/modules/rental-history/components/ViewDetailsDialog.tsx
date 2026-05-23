import {
  Box,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  Stack,
  Typography,
} from "@mui/material";
import { AccessTime, DirectionsCarFilled, Place } from "@mui/icons-material";
import { SecondaryButton } from "../../../components";
import type { RentalDto } from "../../../types";
import dayjs from "dayjs";

export interface ViewDetailsDialogProps {
  open: boolean;
  onClose: () => void;
  booking: RentalDto | null;
}

export const ViewDetailsDialog: React.FC<ViewDetailsDialogProps> = ({
  open,
  onClose,
  booking,
}) => {
  if (!booking) return null;

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>
        Rental Details
        <Typography variant="caption" color="text.secondary" display="block">
          Confirmation number: {booking.confirmationNumber}
        </Typography>
      </DialogTitle>
      <DialogContent dividers>
        <Stack spacing={2}>
          <Stack spacing={1}>
            <Typography variant="subtitle2" color="text.secondary">
              Locations
            </Typography>
            <Stack direction="row" spacing={1.2} alignItems="center">
              <Place fontSize="small" />
              <Typography variant="body2">
                <strong>Pick-up:</strong> {booking.pickupLocation.addressLine},{" "}
                {booking.pickupLocation.name}, {booking.pickupLocation.city}
              </Typography>
            </Stack>
            <Stack direction="row" spacing={1.2} alignItems="center">
              <Place fontSize="small" />
              <Typography variant="body2">
                <strong>Drop-off:</strong> {booking.dropoffLocation.addressLine}
                , {booking.dropoffLocation.name}, {booking.dropoffLocation.city}
              </Typography>
            </Stack>
          </Stack>

          <Stack spacing={1}>
            <Typography variant="subtitle2" color="text.secondary">
              Dates
            </Typography>
            <Stack direction="row" spacing={1.2} alignItems="center">
              <AccessTime fontSize="small" />
              <Typography variant="body2">
                {dayjs(booking.pickupAt).format("DD MMM YYYY, HH:mm")}
              </Typography>
            </Stack>
            <Stack direction="row" spacing={1.2} alignItems="center">
              <AccessTime fontSize="small" />
              <Typography variant="body2">
                {dayjs(booking.dropoffAt).format("DD MMM YYYY, HH:mm")}
              </Typography>
            </Stack>
          </Stack>

          <Divider />

          <Stack spacing={1}>
            <Typography variant="subtitle2" color="text.secondary">
              Vehicle
            </Typography>
            <Stack
              direction="row"
              spacing={1.2}
              alignItems="center"
              flexWrap="wrap"
            >
              <DirectionsCarFilled fontSize="small" />
              <Typography variant="body2">
                {booking.car.make} {booking.car.model}
              </Typography>
            </Stack>
          </Stack>
          <Box>
            <Typography variant="body2" color="text.secondary">
              Total
            </Typography>
            <Typography variant="h6" fontWeight={800}>
              {booking.totalPrice} €
            </Typography>
          </Box>
        </Stack>
      </DialogContent>
      <DialogActions>
        <SecondaryButton onClick={onClose}>Close</SecondaryButton>
      </DialogActions>
    </Dialog>
  );
};
