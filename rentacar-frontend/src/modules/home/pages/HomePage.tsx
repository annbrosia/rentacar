import { Box, CircularProgress } from "@mui/material";
import { useAccountRole } from "../../authentication/hooks";
import { ClientHomePage } from "./client";
import { VendorHomePage } from "./vendor";

export const HomePage: React.FC = () => {
  const { isLoading, isClient, isVendor } = useAccountRole();

  if (isLoading) {
    return (
      <Box
        display="flex"
        justifyContent="center"
        alignItems="center"
        minHeight="100vh"
      >
        <CircularProgress />
      </Box>
    );
  }

  if (isClient) {
    return <ClientHomePage />;
  }

  if (isVendor) {
    return <VendorHomePage />;
  }

  return <Box sx={{ padding: 24 }}>No access</Box>;
};
