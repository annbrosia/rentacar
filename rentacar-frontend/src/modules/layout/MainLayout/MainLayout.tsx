import { Box } from "@mui/material";
import { Header } from "./Header";

export const MainLayout: React.FC<React.PropsWithChildren> = ({ children }) => {
  return (
    <>
      <Header />
      <Box sx={{ p: "56px 0px 0px 0px" }}>{children}</Box>
    </>
  );
};
