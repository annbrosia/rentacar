import { Box } from "@mui/material";
import { RentalSearchForm } from "../../../rent/components";
import { RecentRentals } from "../../../rental-history/components";

export const ClientHomePage: React.FC = () => {
  return (
    <Box sx={{ width: "100%", maxWidth: 1200, mx: "auto" }}>
      <RentalSearchForm />
      <RecentRentals />
    </Box>
  );
};
