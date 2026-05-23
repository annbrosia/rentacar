import {
  AccessTime,
  Cancel,
  CheckCircle,
  DirectionsCarFilled,
  EvStation,
  LocalGasStation,
  Place,
  Settings,
  ShieldOutlined,
} from "@mui/icons-material";
import {
  Box,
  Chip,
  Divider,
  Grid,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableRow,
  Typography,
} from "@mui/material";
import { useNavigate } from "react-router-dom";
import { PrimaryButton, SecondaryButton } from "../../../components";
import { useRentalStore } from "../stores";
import type { InsuranceFeatureDto } from "../../../types";
import dayjs from "dayjs";
import { useCreateRentalMutation } from "../hooks";
import { useSnackbar } from "notistack";
import axios from "axios";

export function isFeatureIncluded(feature: InsuranceFeatureDto): boolean {
  switch (feature.type) {
    case "BOOLEAN":
      return feature.value.toLowerCase() === "true";
    case "INTEGER":
      const numValue = parseInt(feature.value, 10);
      if (feature.label.toLocaleLowerCase().includes("zero")) {
        return numValue === 0;
      }
      return !isNaN(numValue);
    default:
      return false;
  }
}

export const ConfirmPage: React.FC = () => {
  const navigate = useNavigate();
  const { enqueueSnackbar } = useSnackbar();
  const {
    pickup,
    dropoff,
    insurance,
    selectedCar,
    pickupAt,
    dropoffAt,
    getDropoffAt,
    getPickupAt,
    getDuration,
    getTotalPrice,
    reset,
  } = useRentalStore();
  const createRentalMutation = useCreateRentalMutation({
    onSuccess: (response) => {
      reset();
      navigate(`/rental-history?newRental=${response.id}`);
      // SSDF [RV.1]: user-facing messages must be generic and non-sensitive
      enqueueSnackbar(
        "Booking confirmed! You can view it in your rental history",
        { variant: "success" }
      );
    },
    onError: (err) => {
      if (axios.isAxiosError(err) && err.response?.status === 409) {
        enqueueSnackbar(
          "This car just got booked by someone else. Choose another car.",
          { variant: "warning" }
        );
        return;
      }
      enqueueSnackbar(
        "There was an error confirming your rental. Please try again.",
        { variant: "error" }
      );
    },
  });

  const days = getDuration();
  const carTotal = Number(selectedCar?.dailyRentalPrice ?? 0) * days;
  const insuranceTotal = Number(insurance?.pricePerDay ?? 0) * days;
  const subtotal = carTotal + insuranceTotal;
  const taxRate = 0.1;
  const taxAmount = subtotal * taxRate;

  const handleConfirm = () => {
    if (
      !pickup ||
      !dropoff ||
      !pickupAt ||
      !dropoffAt ||
      !selectedCar ||
      !insurance
    ) {
      alert("Missing rental data. Please go back and fill all steps.");
      return;
    }

    createRentalMutation.mutate({
      pickupLocationId: pickup.id,
      dropoffLocationId: dropoff.id,
      carId: selectedCar.id,
      pickupAt,
      dropoffAt,
      insuranceId: insurance.id,
    });
  };

  return (
    <Box sx={{ width: "100%", maxWidth: 1200, mx: "auto" }}>
      <Typography variant="h5" fontWeight={800} gutterBottom>
        Review & confirm
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
        Please check your trip details and costs before confiming your booking.
      </Typography>
      <Paper variant="outlined" sx={{ borderRadius: 3, overflow: "hidden" }}>
        <Grid container sx={{ p: { xs: 2, sm: 3 } }} spacing={3}>
          <Grid size={{ xs: 12, md: 6 }}>
            <Stack spacing={1.2}>
              <Typography variant="subtitle1" fontWeight={700}>
                Trip details
              </Typography>
              <Stack direction="row" spacing={1.2} alignItems="center">
                <Place fontSize="small" />
                <Typography variant="body2">
                  <strong>Pick-up:</strong> {pickup?.city},{" "}
                  {pickup?.addressLine}
                </Typography>
              </Stack>
              <Stack direction="row" spacing={1.2} alignItems="center">
                <Place fontSize="small" />
                <Typography variant="body2">
                  <strong>Drop-off:</strong> {dropoff?.city},{" "}
                  {dropoff?.addressLine}
                </Typography>
              </Stack>
              <Stack direction="row" spacing={1.2} alignItems="center">
                <AccessTime fontSize="small" />
                <Typography variant="body2">
                  {dayjs(getPickupAt()).format("DD MMM YYYY, HH:mm")} -{" "}
                  {dayjs(getDropoffAt()).format("DD MMM YYYY, HH:mm")}
                  <Chip
                    size="small"
                    label={`${getDuration()} ${
                      getDuration() === 1 ? "day" : "days"
                    }`}
                    sx={{ ml: 1 }}
                  />
                </Typography>
              </Stack>
            </Stack>
          </Grid>

          <Grid size={{ xs: 12, md: 6 }}>
            <Stack spacing={1.2}>
              <Typography variant="subtitle1" fontWeight={700}>
                Vehicle
              </Typography>
              <Stack direction="row" spacing={2} alignItems="center">
                <Box
                  component="img"
                  src={selectedCar?.imageUrl}
                  alt="Car title"
                  sx={{ width: 120, height: 72, objectFit: "contain" }}
                />
                <Box>
                  <Typography variant="body1" fontWeight={700}>
                    {selectedCar?.make} {selectedCar?.model}
                  </Typography>
                  <Stack
                    direction="row"
                    spacing={1}
                    alignItems="center"
                    sx={{ mt: 0.5, flexWrap: "wrap" }}
                  >
                    <Chip
                      size="small"
                      icon={<DirectionsCarFilled />}
                      label={`${selectedCar?.seats} seats`}
                    />
                    <Chip
                      size="small"
                      icon={<Settings />}
                      label={
                        selectedCar?.transmission === "AUTOMATIC"
                          ? "A/T"
                          : "M/T"
                      }
                    />

                    <Chip
                      size="small"
                      icon={
                        selectedCar?.fuelType === "ELECTRIC" ? (
                          <EvStation fontSize="small" />
                        ) : selectedCar?.fuelType === "HYBRID" ? (
                          <Stack
                            direction="row"
                            spacing={0.5}
                            alignItems="center"
                          >
                            <LocalGasStation fontSize="small" />
                            <EvStation fontSize="small" />
                          </Stack>
                        ) : (
                          <LocalGasStation fontSize="small" />
                        )
                      }
                      label={
                        selectedCar?.fuelType === "ELECTRIC"
                          ? "Electric"
                          : selectedCar?.fuelType === "HYBRID"
                          ? "Hybrid"
                          : selectedCar &&
                            selectedCar.fuelType.charAt(0).toUpperCase() +
                              selectedCar.fuelType.slice(1).toLowerCase()
                      }
                    />
                  </Stack>
                </Box>
              </Stack>
            </Stack>
          </Grid>

          <Grid size={{ xs: 12 }}>
            <Divider sx={{ my: 1 }} />
          </Grid>

          <Grid size={{ xs: 12, md: 6 }}>
            <Stack spacing={1.2}>
              <Typography variant="subtitle1" fontWeight={700}>
                Insurance
              </Typography>
              <Box>
                {insurance ? (
                  <Stack spacing={1}>
                    <Stack direction="row" spacing={1} alignItems="center">
                      <ShieldOutlined fontSize="small" />
                      <Typography variant="body2" sx={{ fontWeight: 800 }}>
                        {insurance?.name} {insurance?.pricePerDay} € / day
                      </Typography>
                    </Stack>

                    <Stack spacing={1.25} sx={{ mb: 2, pl: 4 }}>
                      {insurance.features.map((f, i) => (
                        <Stack
                          key={i}
                          direction="row"
                          spacing={1.2}
                          alignItems="flex-start"
                          sx={{ opacity: isFeatureIncluded(f) ? 1 : 0.4 }}
                        >
                          {isFeatureIncluded(f) ? (
                            <CheckCircle
                              color="success"
                              sx={{ fontSize: "16px" }}
                            />
                          ) : (
                            <Cancel
                              fontSize="small"
                              color="disabled"
                              sx={{ fontSize: "16px" }}
                            />
                          )}
                          <Typography variant="caption">{f.label}</Typography>
                        </Stack>
                      ))}
                    </Stack>
                  </Stack>
                ) : (
                  <Typography
                    variant="body2"
                    color="text.secondary"
                    fontStyle="italic"
                  >
                    No insurance selected
                  </Typography>
                )}
              </Box>
            </Stack>
          </Grid>

          <Grid size={{ xs: 12, md: 6 }}>
            <Typography variant="subtitle1" fontWeight={700} sx={{ mb: 1 }}>
              Invoice
            </Typography>
            <Table size="small" aria-lable="invoice">
              <TableBody>
                <TableRow>
                  <TableCell>Vehicle</TableCell>
                  <TableCell align="right">{`${carTotal.toFixed(
                    2
                  )} €`}</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell>Insurance</TableCell>
                  <TableCell align="right">{`${insuranceTotal.toFixed(
                    2
                  )} €`}</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell colSpan={2}>
                    <Divider />
                  </TableCell>
                </TableRow>
                <TableRow>
                  <TableCell>Subtotal</TableCell>
                  <TableCell align="right">{`${subtotal.toFixed(
                    2
                  )} €`}</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell>Tax</TableCell>
                  <TableCell align="right">
                    {`${taxAmount.toFixed(2)} €`}
                  </TableCell>
                </TableRow>
                <TableRow>
                  <TableCell colSpan={2}>
                    <Divider />
                  </TableCell>
                </TableRow>
                <TableRow>
                  <TableCell>
                    <Typography variant="subtitle2" fontWeight={800}>
                      Total
                    </Typography>
                  </TableCell>
                  <TableCell align="right">
                    <Typography variant="subtitle2" fontWeight={800}>
                      {`${getTotalPrice().toFixed(2)} €`}
                    </Typography>
                  </TableCell>
                </TableRow>
              </TableBody>
            </Table>
            <Typography variant="caption" color="text.secondary">
              Prices include selected options. Security deposit (if any) is
              shown during pickup.
            </Typography>
          </Grid>
          <Grid size={{ xs: 12 }}>
            <Divider sx={{ my: 2 }} />
            <Stack
              direction={{ xs: "column", sm: "row" }}
              spacing={2}
              justifyContent="flex-end"
              alignItems={{ xs: "stretch", sm: "center" }}
            >
              <SecondaryButton onClick={() => navigate("/")}>
                Cancel
              </SecondaryButton>
              <PrimaryButton onClick={handleConfirm} sx={{ minWidth: 180 }}>
                Confirm booking
              </PrimaryButton>
            </Stack>
          </Grid>
        </Grid>
      </Paper>
    </Box>
  );
};
