
import {
  Box,
  Drawer,
  useMediaQuery,
  useTheme,
} from "@mui/material";

import { useDispatch, useSelector } from "react-redux";

import { setSidebarOpen } from "../../features/settings/settingsSlice";

import SidebarContent from "./SidebarContent";

import {
  SIDEBAR_WIDTH,
  COMPACT_SIDEBAR_WIDTH,
} from "./navigationConfig";

function Sidebar() {
  const theme = useTheme();
  const dispatch = useDispatch();

  const { sidebarOpen, desktopSidebarOpen } =
    useSelector((state) => state.settings);

  const isDesktop = useMediaQuery(
    theme.breakpoints.up("md")
  );

  const isLargeScreen = useMediaQuery(
    theme.breakpoints.up("lg")
  );

  const compact = !isLargeScreen;

  const drawerWidth = compact
    ? COMPACT_SIDEBAR_WIDTH
    : SIDEBAR_WIDTH;

  const handleClose = () => {
    dispatch(setSidebarOpen(false));
  };

  return (
    <>
      {/* Desktop Sidebar */}
      {isDesktop && (
        <Box
          component="aside"
          inert={!desktopSidebarOpen}
          sx={{
            width: desktopSidebarOpen
              ? drawerWidth
              : 0,

            flexShrink: 0,
            overflow: "hidden",

            transition: theme.transitions.create(
              "width",
              {
                duration: 250,
              }
            ),
          }}
        >
          <Drawer
            variant="permanent"
            sx={{
              width: drawerWidth,

              "& .MuiDrawer-paper": {
                width: drawerWidth,
                boxSizing: "border-box",
                borderRight: "1px solid",
                borderColor: "divider",
                overflowX: "hidden",

                transform: desktopSidebarOpen
                  ? "translateX(0)"
                  : "translateX(-100%)",

                visibility: desktopSidebarOpen
                  ? "visible"
                  : "hidden",

                transition:
                  "transform 250ms ease, visibility 250ms",
              },
            }}
          >
            <SidebarContent compact={compact} />
          </Drawer>
        </Box>
      )}

      {/* Mobile Drawer */}
      {!isDesktop && (
        <Drawer
          variant="temporary"
          open={sidebarOpen}
          onClose={handleClose}
          ModalProps={{
            keepMounted: true,
          }}
          sx={{
            "& .MuiDrawer-paper": {
              width: `min(${SIDEBAR_WIDTH}px, 85vw)`,
              boxSizing: "border-box",
            },
          }}
        >
          <SidebarContent
            mobile
            onClose={handleClose}
          />
        </Drawer>
      )}
    </>
  );
}

export default Sidebar;
