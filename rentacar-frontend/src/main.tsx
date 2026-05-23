import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { LoginPage } from "./modules/authentication/pages/LoginPage.tsx";
import { HomePage } from "./modules/home/pages/HomePage.tsx";
import { ProtectedRoute } from "./modules/authentication/components/ProtectedRoute.tsx";
import { ApplicationTheme } from "./ApplicationTheme.tsx";
import { ForgotPasswordPage } from "./modules/authentication/pages/ForgotPasswordPage.tsx";
import { ResetPasswordPage } from "./modules/authentication/pages/ResetPasswordPage.tsx";
import { RentalLayout } from "./modules/rent/components/RentalLayout.tsx";

import { RentalHistoryPage } from "./modules/rental-history/pages/RentalHistoryPage.tsx";
import { SelectCarPage } from "./modules/rent/pages/SelectCarPage.tsx";
import { InsurancePage } from "./modules/rent/pages/InsurancePage.tsx";
import { ConfirmPage } from "./modules/rent/pages/ConfirmPage.tsx";
import { VendorCarsPage } from "./modules/cars/pages/VendorCarsPage.tsx";
import { VendorCarPage } from "./modules/cars/pages/VendorCarPage.tsx";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { SnackbarProvider } from "notistack";

const ApplicationRoutes: React.FC = () => {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/reset-password/*" element={<ResetPasswordPage />} />
        <Route element={<ProtectedRoute />}>
          <Route index element={<Navigate to="/rent/details" replace />} />
          <Route path="/rent/details" element={<HomePage />} />
          <Route path="/rent" element={<RentalLayout />}>
            <Route path="select-car" element={<SelectCarPage />} />
            <Route path="insurance" element={<InsurancePage />} />
            <Route path="confirm" element={<ConfirmPage />} />
          </Route>
          <Route path="/rental-history" element={<RentalHistoryPage />} />
          <Route path="/cars" element={<VendorCarsPage />} />
          <Route path="/cars/:carId" element={<VendorCarPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
};

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1, // SSDF [RV.1]: avoid retry sotrms on auth failures
      refetchOnWindowFocus: false,
    },
    mutations: {
      retry: 0,
    },
  },
});

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <SnackbarProvider
      maxSnack={3}
      anchorOrigin={{ vertical: "top", horizontal: "center" }}
      autoHideDuration={6000}
    >
      <QueryClientProvider client={queryClient}>
        <ApplicationTheme>
          <ApplicationRoutes />
        </ApplicationTheme>
      </QueryClientProvider>
    </SnackbarProvider>
  </StrictMode>
);
