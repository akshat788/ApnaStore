import {
  useEffect,
  useId,
  useRef,
  useState,
} from "react";

import {
  Alert,
  Avatar,
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Snackbar,
  Stack,
  Typography,
} from "@mui/material";

import PhotoCameraOutlinedIcon from
  "@mui/icons-material/PhotoCameraOutlined";

import DeleteOutlineRoundedIcon from
  "@mui/icons-material/DeleteOutlineRounded";

import CheckRoundedIcon from
  "@mui/icons-material/CheckRounded";

import PersonRoundedIcon from
  "@mui/icons-material/PersonRounded";

import { useDispatch, useSelector } from "react-redux";
import { useTranslation } from "react-i18next";

import {
  selectCurrentUser,
  selectProfilePicture,
  selectProfilePictureLoading,
} from "../../features/auth/authSelectors";

import {
  saveUserProfilePicture,
} from "../../features/auth/authThunks";

import {
  prepareProfilePicture,
  ALLOWED_IMAGE_TYPES,
} from "../../utils/profilePicture";

function ProfilePictureEditor() {
  const { t } = useTranslation();

  const dispatch = useDispatch();

  const user = useSelector(selectCurrentUser);
  const picture = useSelector(selectProfilePicture);

  const loading = useSelector(
    selectProfilePictureLoading
  );

  const otherBusy = useSelector(
    (state) =>
      state.auth.profileLoading ||
      state.auth.passwordLoading ||
      state.auth.logoutLoading ||
      state.auth.initializing ||
      state.auth.loading
  );

  const titleId = useId();
  const inputRef = useRef(null);
  const mountedRef = useRef(false);
  const operationRef = useRef(false);
  const selectionRef = useRef(0);

  const [open, setOpen] = useState(false);
  const [preview, setPreview] = useState(null);
  const [processing, setProcessing] = useState(false);
  const [operation, setOperation] = useState(null);
  const [confirmRemove, setConfirmRemove] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const [toast, setToast] = useState(null);

  const busy =
    processing || loading || Boolean(operation);

  const fallback =
    user?.name?.charAt(0).toUpperCase() ||
    <PersonRoundedIcon />;

  useEffect(() => {
    mountedRef.current = true;

    return () => {
      mountedRef.current = false;
      selectionRef.current += 1;
    };
  }, []);

  const handleOpen = () => {
    setPreview(null);
    setFeedback(null);
    setConfirmRemove(false);
    setOpen(true);
  };

  const handleClose = () => {
    if (busy) return;

    selectionRef.current += 1;

    setOpen(false);
    setPreview(null);
    setFeedback(null);
    setConfirmRemove(false);
  };

  const handleFileChange = async (event) => {
    const file = event.target.files?.[0];

    // Allow the same file to be selected again.
    event.target.value = "";

    if (!file || busy || otherBusy) return;

    const selectionId = ++selectionRef.current;

    setProcessing(true);
    setPreview(null);
    setFeedback(null);
    setConfirmRemove(false);

    try {
      const result =
        await prepareProfilePicture(file);

      if (
        mountedRef.current &&
        selectionRef.current === selectionId
      ) {
        setPreview(result);
      }
    } catch (error) {
      if (
        mountedRef.current &&
        selectionRef.current === selectionId
      ) {
        setFeedback({
          severity: "error",
          key: `errors.${error.code || "processingFailed"}`,
        });
      }
    } finally {
      if (
        mountedRef.current &&
        selectionRef.current === selectionId
      ) {
        setProcessing(false);
      }
    }
  };

  const handleDiscard = () => {
    setPreview(null);
    setFeedback(null);
  };

  const handleOperation = async (remove = false) => {
    if (
      busy ||
      otherBusy ||
      operationRef.current
    ) return;

    if (remove && (!picture || !confirmRemove)) {
      return;
    }

    if (!remove && !preview) {
      return;
    }

    operationRef.current = true;

    setOperation(remove ? "remove" : "save");
    setFeedback(null);

    try {
      await dispatch(
        saveUserProfilePicture(
          remove ? null : preview
        )
      ).unwrap();

      if (!mountedRef.current) return;

      setPreview(null);
      setConfirmRemove(false);
      setOpen(false);

      setToast(
        remove ? "removed" : "saved"
      );
    } catch {
      if (!mountedRef.current) return;

      setFeedback({
        severity: "error",
        key: remove
          ? "removeFailed"
          : "uploadFailed",
      });
    } finally {
      operationRef.current = false;

      if (mountedRef.current) {
        setOperation(null);
      }
    }
  };

  return (
    <>
      {/* Profile card avatar */}
      <Stack
        spacing={0.75}
        sx={{
          alignItems: "center",
          alignSelf: {
            xs: "center",
            sm: "center",
          },
          flexShrink: 0,
        }}
      >
        <Avatar
          src={picture || undefined}
          alt={user?.name || ""}
          sx={{
            width: { xs: 76, sm: 88 },
            height: { xs: 76, sm: 88 },
            bgcolor: "primary.light",
            color: "primary.dark",
            fontSize: "2rem",
            fontWeight: 700,

            border: "3px solid",
            borderColor: "background.paper",
            boxShadow: "0 0 0 1px rgba(0,0,0,0.08)",
          }}
        >
          {fallback}
        </Avatar>

        <Button
          size="small"
          variant="text"
          startIcon={<PhotoCameraOutlinedIcon />}
          onClick={handleOpen}
          disabled={busy || otherBusy}
          sx={{
            fontSize: "0.75rem",
            whiteSpace: "nowrap",
            textTransform: "none",
          }}
        >
          {t(
            picture
              ? "profile.picture.change"
              : "profile.picture.add"
          )}
        </Button>
      </Stack>

      {/* Picture management dialog */}
      <Dialog
        open={open}
        onClose={handleClose}
        fullWidth
        maxWidth="xs"
        aria-labelledby={titleId}
        slotProps={{
          paper: {
            sx: {
              borderRadius: 3,
              m: { xs: 2, sm: 3 },
            },
          },
        }}
      >
        <DialogTitle
          id={titleId}
          sx={{ fontWeight: 700 }}
        >
          {t("profile.picture.title")}
        </DialogTitle>

        <DialogContent>
          <Stack
            spacing={2.5}
            sx={{
              pt: 1,
              alignItems: "center",
            }}
          >
            <Box sx={{ position: "relative" }}>
              <Avatar
                src={
                  preview ||
                  picture ||
                  undefined
                }
                alt={t("profile.picture.preview")}
                sx={{
                  width: 128,
                  height: 128,
                  bgcolor: "primary.light",
                  color: "primary.dark",
                  fontSize: "3rem",
                  fontWeight: 700,
                  opacity: processing ? 0.5 : 1,
                }}
              >
                {fallback}
              </Avatar>

              {processing && (
                <CircularProgress
                  size={32}
                  sx={{
                    position: "absolute",
                    top: "50%",
                    left: "50%",
                    mt: "-16px",
                    ml: "-16px",
                  }}
                />
              )}
            </Box>

            <Typography
              variant="body2"
              color="text.secondary"
              sx={{ textAlign: "center" }}
            >
              {t("profile.picture.hint")}
            </Typography>

            <input
              ref={inputRef}
              type="file"
              accept={ALLOWED_IMAGE_TYPES.join(",")}
              onChange={handleFileChange}
              aria-label={t("profile.picture.choose")}
              hidden
            />

            {!confirmRemove && (
              <Button
                fullWidth
                variant="outlined"
                startIcon={<PhotoCameraOutlinedIcon />}
                disabled={busy || otherBusy}
                onClick={() => inputRef.current?.click()}
              >
                {t(
                  processing
                    ? "profile.picture.processing"
                    : "profile.picture.choose"
                )}
              </Button>
            )}

            {preview && !confirmRemove && (
              <>
                <Alert
                  severity="info"
                  sx={{ width: "100%" }}
                >
                  {t("profile.picture.ready")}
                </Alert>

                <Button
                  size="small"
                  disabled={busy}
                  onClick={handleDiscard}
                >
                  {t("profile.picture.discard")}
                </Button>
              </>
            )}

            {confirmRemove && (
              <Alert
                severity="warning"
                sx={{ width: "100%" }}
              >
                {t("profile.picture.removeConfirm")}
              </Alert>
            )}

            {feedback && (
              <Alert
                severity={feedback.severity}
                sx={{ width: "100%" }}
              >
                {t(
                  `profile.picture.${feedback.key}`,
                  {
                    defaultValue: t(
                      "profile.picture.errors.processingFailed"
                    ),
                  }
                )}
              </Alert>
            )}
          </Stack>
        </DialogContent>

        <DialogActions
          disableSpacing
          sx={{
            px: 3,
            pb: 3,
            gap: 1,
            flexWrap: "wrap",
          }}
        >
          <Button
            disabled={busy}
            onClick={
              confirmRemove
                ? () => setConfirmRemove(false)
                : handleClose
            }
          >
            {t(
              confirmRemove
                ? "profile.picture.cancel"
                : "profile.picture.close"
            )}
          </Button>

          {confirmRemove ? (
            <Button
              variant="contained"
              color="error"
              disabled={busy || otherBusy}
              onClick={() => handleOperation(true)}
              startIcon={
                operation === "remove"
                  ? <CircularProgress size={16} color="inherit" />
                  : <DeleteOutlineRoundedIcon />
              }
            >
              {t(
                operation === "remove"
                  ? "profile.picture.removing"
                  : "profile.picture.remove"
              )}
            </Button>
          ) : (
            <>
              {picture && !preview && (
                <Button
                  color="error"
                  disabled={busy || otherBusy}
                  startIcon={<DeleteOutlineRoundedIcon />}
                  onClick={() => {
                    setFeedback(null);
                    setConfirmRemove(true);
                  }}
                >
                  {t("profile.picture.remove")}
                </Button>
              )}

              <Button
                variant="contained"
                disabled={
                  !preview || busy || otherBusy
                }
                onClick={() => handleOperation(false)}
                startIcon={
                  operation === "save"
                    ? <CircularProgress size={16} color="inherit" />
                    : <CheckRoundedIcon />
                }
              >
                {t(
                  operation === "save"
                    ? "profile.picture.uploading"
                    : "profile.picture.save"
                )}
              </Button>
            </>
          )}
        </DialogActions>
      </Dialog>

      {/* Success notification */}
      <Snackbar
        open={Boolean(toast)}
        autoHideDuration={3500}
        onClose={() => setToast(null)}
        anchorOrigin={{
          vertical: "top",
          horizontal: "center",
        }}
      >
        <Alert
          severity="success"
          variant="filled"
          onClose={() => setToast(null)}
        >
          {toast
            ? t(`profile.picture.${toast}`)
            : ""}
        </Alert>
      </Snackbar>
    </>
  );
}

export default ProfilePictureEditor;