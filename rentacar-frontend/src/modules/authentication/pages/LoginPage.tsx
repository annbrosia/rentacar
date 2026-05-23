import {
  Alert,
  Box,
  FormControl,
  Grid,
  Link,
  Paper,
  TextField,
  Typography,
} from "@mui/material";
import loginImageSrc from "../../../assets/login-image.png";
import { useNavigate } from "react-router-dom";
import { PrimaryButton } from "../../../components";
import * as yup from "yup";
import { useLogin } from "../hooks";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";

// SSDF [PW.4]: client-side validation improves ux, but security relies on server validation
const schema = yup.object({
  email: yup
    .string()
    .trim()
    .email("Invalid email")
    .required("Email is required"),
  password: yup.string().required("Password is required"),
});

type FormValues = yup.InferType<typeof schema>;

export const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const login = useLogin();

  // SSDF [PW.1]: keep only minimal auth data in memory; do not persist secrets
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: yupResolver(schema),
    mode: "onTouched",
    defaultValues: { email: "", password: "" },
  });

  const onSubmit = handleSubmit(async (values) => {
    await login.mutateAsync({
      email: values.email,
      password: values.password,
      fingerprint: navigator.userAgent,
    });
    navigate("/");
  });

  return (
    <Box
      sx={{
        height: "85vh",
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
                Sign in
              </Typography>
            </Box>

            {/* SSDF [RV.1]: fail clearly without leaking details */}
            {login.isError && (
              <Alert severity="error" sx={{ mb: 2 }}>
                Sign-in failed. Check your credentials and try again.
              </Alert>
            )}

            <Box component="form" onSubmit={onSubmit} noValidate>
              <FormControl fullWidth margin="normal">
                <TextField
                  label="Email"
                  autoComplete="username"
                  size="small"
                  placeholder="username@example.com"
                  {...register("email")}
                  error={!!errors.email}
                  helperText={errors.email?.message}
                />
              </FormControl>
              <FormControl fullWidth margin="normal">
                <TextField
                  label="Password"
                  type="password"
                  autoComplete="current-password"
                  placeholder="*****"
                  size="small"
                  {...register("password")}
                  error={!!errors.password}
                  helperText={errors.password?.message}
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
                  href="/forgot-password"
                  underline="hover"
                  sx={(theme) => ({
                    fontSize: 14,
                    color: theme.palette.text.primary,
                  })}
                >
                  Forgot password?
                </Link>
              </Box>
              {/* SSDF [PO.3]: consistent ux for auth flows; disable while submitting to avoid dup requests */}
              <PrimaryButton
                type="submit"
                fullWidth
                disabled={isSubmitting || login.isPending}
              >
                {isSubmitting || login.isPending ? "Signing in..." : "Sign in"}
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
