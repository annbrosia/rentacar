import { AppBar, Box, Link, Toolbar, Typography } from "@mui/material";
import React from "react";
import { Link as RouterLink } from "react-router-dom";

export interface MainLayoutAppBarProps {
  actions: React.ReactNode;
}

const MainLayoutToolbar: React.FC<MainLayoutAppBarProps> = React.memo(
  ({ actions }) => {
    return (
      <Toolbar
        sx={(theme) => ({
          display: "flex",
          justifyContent: "flex-end",
          bgcolor: theme.palette.text.primary,
          color: "white",
        })}
      >
        <Box
          sx={{ display: "flex", alignItems: "center", gap: 1.25, flexGrow: 1 }}
        >
          <Link
            underline="none"
            component={RouterLink}
            to="/"
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 1,
              color: "inherit",
            }}
          >
            <Typography variant="h6" sx={{ fontWeight: 750, lineHeight: 1 }}>
              RENT A CAR
            </Typography>
          </Link>
        </Box>
        {actions}
      </Toolbar>
    );
  }
);

export const MainLayoutAppBar: React.FC<MainLayoutAppBarProps> = ({
  actions,
}) => (
  <AppBar>
    <MainLayoutToolbar actions={actions} />
  </AppBar>
);
