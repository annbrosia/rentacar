import { Box } from "@mui/material";
import { Outlet, useLocation } from "react-router-dom";
import { RentalStepsHeader } from "./RentalStepsHeader";

const routeToStepIndex: Record<string, number> = {
  "/rent/select-car": 1,
  "/rent/insurance": 2,
  "/rent/confirm": 3,
};

export const RentalLayout: React.FC = () => {
  const { pathname } = useLocation();
  const activeStep = routeToStepIndex[pathname] ?? 1;

  return (
    <Box>
      <RentalStepsHeader activeStep={activeStep} />
      <Box sx={{ p: { xs: 2, sm: 4 } }}>
        <Outlet />
      </Box>
    </Box>
  );
};
