import { createTheme } from "@mui/material";
import "./body.css";

export const theme = createTheme({
  palette: {
    mode: "light",
    primary: {
      main: "#0F172A",
      dark: "#0B1222",
      light: "#1E293B",
      contrastText: "#FFFFFF",
    },
    background: {
      default: "#FFF",
      paper: "#FFF",
    },
    text: {
      primary: "#0F172A",
      secondary: "#334155",
    },
    divider: "#E2E8F0",
  },
  breakpoints: {
    values: {
      xs: 480,
      sm: 600,
      md: 900,
      lg: 1200,
      xl: 1536,
    },
  },
  typography: {
    fontFamily: "'Nunito', 'sans-serif'",
  },
});
