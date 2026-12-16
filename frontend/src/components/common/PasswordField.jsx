
import { useState } from "react";

import {
  TextField,
  InputAdornment,
  IconButton,
} from "@mui/material";

import LockOutlinedIcon from
  "@mui/icons-material/LockOutlined";

import VisibilityOutlinedIcon from
  "@mui/icons-material/VisibilityOutlined";

import VisibilityOffOutlinedIcon from
  "@mui/icons-material/VisibilityOffOutlined";

function PasswordField({
  showPasswordLabel = "Show password",
  hidePasswordLabel = "Hide password",
  ...props
}) {
  const [visible, setVisible] = useState(false);

  return (
    <TextField
      {...props}
      fullWidth
      type={visible ? "text" : "password"}
      slotProps={{
        input: {
          startAdornment: (
            <InputAdornment position="start">
              <LockOutlinedIcon
                sx={{
                  fontSize: 20,
                  color: "text.secondary",
                }}
              />
            </InputAdornment>
          ),

          endAdornment: (
            <InputAdornment position="end">
              <IconButton
                type="button"
                edge="end"
                aria-label={
                  visible
                    ? hidePasswordLabel
                    : showPasswordLabel
                }
                aria-pressed={visible}
                onClick={() =>
                  setVisible((previous) => !previous)
                }
                onMouseDown={(event) =>
                  event.preventDefault()
                }
              >
                {visible ? (
                  <VisibilityOffOutlinedIcon
                    fontSize="small"
                  />
                ) : (
                  <VisibilityOutlinedIcon
                    fontSize="small"
                  />
                )}
              </IconButton>
            </InputAdornment>
          ),
        },
      }}
    />
  );
}

export default PasswordField;
