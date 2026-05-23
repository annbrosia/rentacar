import { Box, Grid, Stack } from "@mui/material";
import {
  EarningsThisWeekCard,
  MostBookingCars,
  QuickAddCarCard,
  VendorCarsPreviewTable,
} from "../../components/vendor";
import { useNavigate } from "react-router-dom";

export const VendorHomePage: React.FC = () => {
  const navigate = useNavigate();

  return (
    <Box
      sx={{ width: "100%", maxWidth: 1200, mx: "auto", p: { xs: 2, sm: 4 } }}
    >
      <Grid container spacing={3}>
        <Grid size={{ xs: 12, md: 6 }}>
          <VendorCarsPreviewTable onSeeAll={() => navigate("/cars")} />
          <Box sx={{ mt: 2 }}>
            <MostBookingCars />
          </Box>
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <Stack spacing={2}>
            <EarningsThisWeekCard />
            <QuickAddCarCard />
          </Stack>
        </Grid>
      </Grid>
    </Box>
  );
};
