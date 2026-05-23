import { Button, styled, type ButtonProps } from "@mui/material";
import React from "react";

const Root = styled(Button)(({ theme }) => ({
  borderRadius: "8px",
  textTransform: "none",
  paddingBlock: theme.spacing(1.25),
  boxShadow: "none",
  background: theme.palette.primary.contrastText,
  color: theme.palette.primary.main,
  lineHeight: "20px",
  letterSpacing: "normal",
  padding: theme.spacing(1, 2),
  "&:hover": { boxShadow: "none" },
}));

export const SecondaryButton = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ children, ...rest }, ref) => {
    return (
      <Root ref={ref} disableElevation={true} variant="outlined" {...rest}>
        {children}
      </Root>
    );
  }
);
SecondaryButton.displayName = "SecondaryButton";
