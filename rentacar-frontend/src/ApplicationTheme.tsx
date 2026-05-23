import { ThemeProvider } from "@mui/material";
import { theme } from "./theme";

export const ApplicationTheme: React.FC<React.PropsWithChildren> = ({
  children,
}) => {
  return <ThemeProvider theme={theme}>{children}</ThemeProvider>;
};
