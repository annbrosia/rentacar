import { Logout } from "@mui/icons-material";
import {
  Avatar,
  IconButton,
  ListItemIcon,
  ListItemText,
  Menu,
  MenuItem,
  Tooltip,
} from "@mui/material";
import {
  bindMenu,
  bindTrigger,
  usePopupState,
} from "material-ui-popup-state/hooks";
import { useNavigate } from "react-router-dom";
import { useLogout, useMe } from "../../authentication/hooks";

function stringToColor(string: string) {
  let hash = 0;
  let i;

  for (i = 0; i < string.length; i += 1) {
    hash = string.charCodeAt(i) + ((hash << 5) - hash);
  }

  let color = "#";

  for (i = 0; i < 3; i += 1) {
    const value = (hash >> (i * 8)) & 0xff;
    color += `00${value.toString(16)}`.slice(-2);
  }

  return color;
}

function stringAvatar(name: string) {
  return {
    sx: {
      bgcolor: stringToColor(name),
      fontSize: "16px",
    },
    children: `${name.split(" ")[0][0]}${name.split(" ")[1][0]}`,
  };
}

export const SettingsMenu: React.FC = () => {
  const popupState = usePopupState({
    variant: "popover",
    popupId: "profileMenu",
  });
  const navigate = useNavigate();
  const logout = useLogout();
  const me = useMe();

  const handleLogout = async () => {
    await logout.mutateAsync();
    popupState.close();
    navigate("/login");
  };

  if (!me.data) {
    return;
  }

  return (
    <>
      <Tooltip placement="bottom-end" title={me.data?.fullName ?? ""}>
        <IconButton {...bindTrigger(popupState)} sx={{ p: 0 }}>
          <Avatar {...stringAvatar(me.data?.fullName ?? "")} />
        </IconButton>
      </Tooltip>
      <Menu
        {...bindMenu(popupState)}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
        transformOrigin={{
          vertical: "top",
          horizontal: "right",
        }}
      >
        <MenuItem onClick={handleLogout} sx={{ minWidth: "214px" }}>
          <ListItemIcon>
            <Logout fontSize="small" />
          </ListItemIcon>
          <ListItemText>Sign Out</ListItemText>
        </MenuItem>
      </Menu>
    </>
  );
};
