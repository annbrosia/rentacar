import { Box } from "@mui/material";
import { MainLayoutAppBar } from "./MainLayoutAppBar";
import { SettingsMenu } from "./SettingsMenu";

export const Header: React.FC = () => {
  return (
    <MainLayoutAppBar
      actions={
        <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
          <SettingsMenu />
        </Box>
      }
    />
  );
};
