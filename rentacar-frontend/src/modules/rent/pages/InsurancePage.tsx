import { Box, Card, Grid, Skeleton, Typography } from "@mui/material";

import { useNavigate } from "react-router-dom";
import { InsurancePackageCard } from "../components";
import { useListInsurances } from "../hooks";
import { useRentalStore } from "../stores";
import { SecondaryButton } from "../../../components";
import type { InsuranceDto } from "../../../types";

export const InsurancePage: React.FC = () => {
  const navigate = useNavigate();
  const { data: insurances, isLoading, isError } = useListInsurances();
  const { getDuration, setInsurance, nextStep } = useRentalStore();

  const handleSubmit = (insurance: InsuranceDto) => {
    setInsurance(insurance);
    nextStep();
    navigate("/rent/confirm");
  };

  if (isError) {
    return (
      <Box sx={{ maxWidth: 1200, mx: "auto" }}>
        <Typography variant="h5" fontWeight={800} gutterBottom>
          Failed to load insurances
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          Please try again or go back to modify your search.
        </Typography>
        <SecondaryButton onClick={() => navigate("/rent/select-car")}>
          Back to Cars
        </SecondaryButton>
      </Box>
    );
  }

  return (
    <Box sx={{ maxWidth: 1200, mx: "auto" }}>
      <Typography variant="h5" fontWeight={800} gutterBottom>
        Choose your insurance
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
        Compare coverage options and pick the protection that suits your trip.
      </Typography>
      <Grid container spacing={2} justifyContent="center">
        {isLoading
          ? [1, 2, 3].map(() => (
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
          : insurances?.map((pkg) => (
              <Grid key={pkg.id} size={{ xs: 12, md: 6, lg: 4 }}>
                <InsurancePackageCard
                  pkg={pkg}
                  rentalDays={getDuration()}
                  onSelect={handleSubmit}
                  ctaLabel="Select"
                />
              </Grid>
            ))}
      </Grid>
    </Box>
  );
};
