import { Button, styled, type ButtonProps } from "@mui/material";
import React from "react";

const Root = styled(Button)(({ theme }) => ({
  borderRadius: "8px",
  textTransform: "none",
  paddingBlock: theme.spacing(1.25),
  boxShadow: "none",
  background: theme.palette.primary.main,
  color: theme.palette.primary.contrastText,
  lineHeight: "20px",
  letterSpacing: "normal",
  padding: theme.spacing(1, 2),
  "&:hover": { boxShadow: "none", background: theme.palette.primary.dark },
  "&.Mui-disabled": {
    cursor: "not-allowed",
    opacity: 0.55,
    color: theme.palette.primary.contrastText,
  },
}));

export const PrimaryButton = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ children, ...rest }, ref) => {
    return (
      <Root ref={ref} disableElevation={true} {...rest}>
        {children}
      </Root>
    );
  }
);
PrimaryButton.displayName = "PrimaryButton";
