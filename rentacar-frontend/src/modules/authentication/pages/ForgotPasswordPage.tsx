import {
  Box,
  FormControl,
  Grid,
  Paper,
  TextField,
  Typography,
  Link,
} from "@mui/material";
import loginImageSrc from "../../../assets/login-image.png";
import { useState } from "react";
import { PrimaryButton } from "../../../components";
import * as yup from "yup";
import { useForgotPassword } from "../hooks";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";

const schema = yup.object({
  email: yup
    .string()
    .trim()
    .email("Enter a valid email")
    .required("Email is required"),
});
type FormValues = yup.InferType<typeof schema>;

export const ForgotPasswordPage: React.FC = () => {
  const [isEmailSent, setEmailSent] = useState(false);
  const forgot = useForgotPassword();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
  } = useForm<FormValues>({
    resolver: yupResolver(schema),
    defaultValues: { email: "" },
    mode: "onTouched",
  });

  const onSubmit = handleSubmit(async (values) => {
    // SSDF [PW.4]: do not leak whether the account exists; UI always shows success message
    await forgot.mutateAsync({ email: values.email });
    setEmailSent(true);
    reset();
  });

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
                {isEmailSent ? "Check your email" : "Reset your password"}
              </Typography>
            </Box>
            <Typography
              variant="body2"
              sx={{ whiteSpace: "pre-line", mb: isEmailSent ? 2 : 0 }}
            >
              {isEmailSent
                ? "If an account exists for the information you entered, we’ve sent a password reset link to that email address.\n\nThe link expires in 60 minutes.\nCheck your inbox and spam/junk folders.\n\nDidn’t get it? Wait a few minutes, then try again or contact support."
                : "Enter your username or email. If it matches an account, we'll email a link to reset your password."}
            </Typography>

            <Box component="form" onSubmit={onSubmit} noValidate>
              {!isEmailSent && (
                <FormControl fullWidth margin="normal">
                  <TextField
                    label="Email or Username"
                    autoComplete="username"
                    size="small"
                    placeholder="username@example.com"
                    {...register("email")}
                    error={!!errors.email}
                    helperText={errors.email?.message}
                  />
                </FormControl>
              )}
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
              {!isEmailSent && (
                <PrimaryButton
                  type="submit"
                  fullWidth
                  disabled={isSubmitting || forgot.isPending}
                >
                  {isSubmitting || forgot.isPending
                    ? "Sending..."
                    : "Send reset link"}
                </PrimaryButton>
              )}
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
