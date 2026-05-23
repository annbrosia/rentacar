import {
  Box,
  FormControl,
  Grid,
  Paper,
  TextField,
  Typography,
  Link,
  InputAdornment,
  IconButton,
  Alert,
} from "@mui/material";
import loginImageSrc from "../../../assets/login-image.png";
import { useState } from "react";
import * as yup from "yup";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { Visibility, VisibilityOff } from "@mui/icons-material";
import { useNavigate, useSearchParams } from "react-router-dom";
import { PrimaryButton } from "../../../components";
import { useResetPassword } from "../hooks";

type FormValues = {
  password: string;
  confirmPassword: string;
};

// SSDF [PW.4]: client-side validation for ux; server still enforces real policy
const schema = yup.object({
  password: yup
    .string()
    .min(8, "At least 8 characters")
    .required("Please enter a new password"),
  confirmPassword: yup
    .string()
    .oneOf([yup.ref("password")], "Passwords do not match")
    .required("Please confirm your new password"),
});

export const ResetPasswordPage: React.FC = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const resetPassword = useResetPassword();

  // SSDF [PW.4]: token comes from URL; do not log it or presist it
  const token = params.get("token") ?? "";

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting, isValid },
  } = useForm<FormValues>({
    resolver: yupResolver(schema),
    mode: "onChange",
  });

  const onSubmit = async (values: FormValues) => {
    if (!token) {
      return;
    }
    await resetPassword.mutateAsync({ token, newPassword: values.password });
    // SSDF [RV.1]: clear sensitive state by navigating away after success
    navigate("/login", { replace: true });
  };

  const tokenMissing = !token;

  return (
    <Box
      sx={{
        height: { xs: "100svh", md: "85dvh" },
        display: "grid",
        placeItems: "center",
        p: { xs: 2, sm: 4 },
        overflow: "hidden",
      }}
    >
      <Paper
        elevation={2}
        sx={{
          width: "100%",
          maxWidth: 980,

          borderRadius: 4,
          overflow: "hidden",
        }}
      >
        <Grid container>
          <Grid size={{ xs: 12, md: 6 }} sx={{ p: { xs: 3, sm: 5 } }}>
            <Typography variant="h4" fontWeight={800} gutterBottom>
              RENT A CAR
            </Typography>

            <Box sx={{ mb: 1 }}>
              <Typography variant="h5" fontWeight={800} gutterBottom>
                Set your new password
              </Typography>
            </Box>
            <Typography variant="body2" sx={{ whiteSpace: "pre-line", mb: 0 }}>
              Enter and confirm a new password to complete the reset.
            </Typography>

            {/* SSDF [RV.1]: clear, generic errors; do not expose token details */}
            {tokenMissing && (
              <Alert severity="warning" sx={{ mb: 2, mt: 2 }}>
                This reset link is missing a token. Please use the link from
                your email or{" "}
                <Link href="/forgot-password" underline="hover">
                  request a new one
                </Link>
                .
              </Alert>
            )}

            {resetPassword.isError && !tokenMissing && (
              <Alert severity="error" sx={{ mb: 2, mt: 2 }}>
                The reset link is invalid or expired. Please{" "}
                <Link href="/forgot-password" underline="hover">
                  request a new one
                </Link>
                .
              </Alert>
            )}

            <Box component="form" onSubmit={handleSubmit(onSubmit)} noValidate>
              <FormControl fullWidth margin="normal">
                <TextField
                  label="New password"
                  autoComplete="new-password"
                  size="small"
                  placeholder="********"
                  type={showPassword ? "text" : "password"}
                  error={!!errors.password}
                  helperText={errors.password?.message || ""}
                  {...register("password")}
                  InputProps={{
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton
                          aria-label={
                            showPassword ? "Hide password" : "Show password"
                          }
                          onClick={() => setShowPassword((prev) => !prev)}
                          edge="end"
                        >
                          {showPassword ? <VisibilityOff /> : <Visibility />}
                        </IconButton>
                      </InputAdornment>
                    ),
                  }}
                />
              </FormControl>
              <FormControl fullWidth margin="normal">
                <TextField
                  label="Confirm new password"
                  autoComplete="confirmPassword"
                  size="small"
                  placeholder="********"
                  type={showConfirm ? "text" : "password"}
                  error={!!errors.confirmPassword}
                  helperText={errors.confirmPassword?.message || ""}
                  {...register("confirmPassword")}
                  InputProps={{
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton
                          aria-label={
                            showConfirm ? "Hide password" : "Show password"
                          }
                          onClick={() => setShowConfirm((prev) => !prev)}
                          edge="end"
                        >
                          {showConfirm ? <VisibilityOff /> : <Visibility />}
                        </IconButton>
                      </InputAdornment>
                    ),
                  }}
                />
              </FormControl>

              <Box
                display="flex"
                alignItems="center"
                justifyContent="space-between"
                mt={1}
                mb={2}
              >
                <Link
                  href="/login"
                  underline="hover"
                  sx={(theme) => ({
                    fontSize: 14,
                    color: theme.palette.text.primary,
                  })}
                >
                  Back to sign in
                </Link>
              </Box>

              <PrimaryButton
                type="submit"
                fullWidth
                disabled={
                  isSubmitting ||
                  !isValid ||
                  tokenMissing ||
                  resetPassword.isPending
                }
              >
                {isSubmitting || resetPassword.isPending
                  ? "Resetting..."
                  : "Reset password"}
              </PrimaryButton>
            </Box>
          </Grid>
          <Grid
            size={{ xs: 12, md: 6 }}
            sx={{
              bgcolor: "#F4FDFF",
              display: "grid",
              placeItems: "center",
              p: { xs: 3, sm: 5 },
            }}
          >
            <Box
              sx={{
                width: "100%",
                maxWidth: 420,
                aspectRatio: "4 / 3",
                display: "grid",
                placeItems: "center",
              }}
            >
              <Box
                component="img"
                src={loginImageSrc}
                alt="Login illustration"
                sx={{ width: "100%", height: "auto" }}
              />
            </Box>
          </Grid>
        </Grid>
      </Paper>
    </Box>
  );
};
