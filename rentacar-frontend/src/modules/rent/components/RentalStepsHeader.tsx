import {
  Box,
  Paper,
  Step,
  StepButton,
  Stepper,
  Typography,
} from "@mui/material";
import { rentalSteps } from "../data";
import type React from "react";
import { useRentalStore } from "../stores";
import { useNavigate } from "react-router-dom";

export interface RentalStepsHeaderProps {
  activeStep: number;
}

export const RentalStepsHeader: React.FC<RentalStepsHeaderProps> = ({
  activeStep,
}) => {
  const { setCurrentStep } = useRentalStore();
  const navigate = useNavigate();

  const handleStepClick = (index: number) => {
    setCurrentStep(index);
    if (index === 0) {
      navigate("/rent/details");
    } else if (index === 1) {
      navigate("/rent/select-car");
    } else if (index === 2) {
      navigate("/rent/insurance");
    } else if (index === 3) {
      navigate("/rent/confirm");
    }
  };

  return (
    <Box sx={{ width: "100%", maxWidth: 1200, mx: "auto", mt: 3 }}>
      <Paper
        square
        elevation={0}
        sx={{
          p: 2,
          m: 0,
          borderBottom: 1,
          border: "none",
          backgroundColor: "inherit",
        }}
      >
        <Box width="100%">
          <Stepper activeStep={activeStep} alternativeLabel>
            {rentalSteps.map((label, index) => (
              <Step key={label}>
                <StepButton
                  onClick={() => handleStepClick(index)}
                  disableRipple
                >
                  <Typography variant="body1" sx={{ fontSize: "18px" }}>
                    {label}
                  </Typography>
                </StepButton>
              </Step>
            ))}
          </Stepper>
        </Box>
      </Paper>
    </Box>
  );
};
