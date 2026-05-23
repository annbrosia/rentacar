import { Box, Card, Grid, Skeleton, Typography } from "@mui/material";
import { useNavigate } from "react-router-dom";
import { CarCard, SecondaryButton } from "../../../components";
import { useRentalStore } from "../stores";
import { useListCars } from "../hooks";
import { useEffect } from "react";
import type { CarDisplayDto } from "../../../types";

export const SelectCarPage: React.FC = () => {
  const navigate = useNavigate();
  const {
    pickup,
    dropoff,
    getPickupAt,
    getDropoffAt,
    nextStep,
    setSelectedCar,
  } = useRentalStore();

  const pickuAt = getPickupAt();
  const dropoffAt = getDropoffAt();

  useEffect(() => {
    if (!pickup || !dropoff || !pickuAt || !dropoffAt) {
      navigate("/rent/details");
    }
  }, [pickup, dropoff, pickuAt, dropoffAt, navigate]);

  const {
    data: cars,
    isLoading,
    isError,
  } = useListCars(
    pickup?.id ?? "",
    dropoff?.id ?? "",
    pickuAt?.toISOString() ?? "",
    dropoffAt?.toISOString() ?? ""
  );

  const handleSelectCar = (car: CarDisplayDto) => {
    setSelectedCar(car);
    nextStep();
    navigate("/rent/insurance");
  };

  if (isError) {
    return (
      <Box sx={{ maxWidth: 1200, mx: "auto" }}>
        <Typography variant="h5" fontWeight={800} gutterBottom>
          Failed to load available cars
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          Please try again or go back to modify your search.
        </Typography>
        <SecondaryButton onClick={() => navigate("/rent/details")}>
          Back to Search
        </SecondaryButton>
      </Box>
    );
  }

  return (
    <Box sx={{ maxWidth: 1200, mx: "auto" }}>
      <Typography variant="h5" fontWeight={800} gutterBottom>
        Choose your car
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
        Compare options and pick the vehicle that fits your trip.
      </Typography>
      <Grid container spacing={2}>
        {isLoading
          ? [1, 2, 3, 4, 5, 6].map(() => (
              <Card
                variant="outlined"
                sx={{
                  borderRadius: 3,
                  overflow: "hidden",
                  borderColor: "divider",
                  minWidth: 360,
                  height: 320,
                }}
              >
                <Skeleton
                  variant="rectangular"
                  sx={{ width: "100%", height: "100%" }}
                />
              </Card>
            ))
          : cars?.map((car) => (
              <Grid key={car.id} size={{ xs: 12, md: 6, lg: 4 }}>
                <CarCard
                  car={car}
                  onSelect={handleSelectCar}
                  ctaLabel="Choose"
                />
              </Grid>
            ))}
      </Grid>
    </Box>
  );
};
