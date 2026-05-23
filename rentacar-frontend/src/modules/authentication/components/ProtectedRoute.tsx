import { Navigate, Outlet, useLocation } from "react-router-dom";
import { MainLayout } from "../../layout";
import { useEffect, useState } from "react";
import { auth } from "../../../auth";

// SSDF [PO.3]: centralize auth gate so all protected routes get the same checks

type GuardState = "checking" | "authed" | "unauthed";

export const ProtectedRoute: React.FC = () => {
  const location = useLocation();
  const [state, setState] = useState<GuardState>("checking");

  useEffect(() => {
    const run = async () => {
      await auth.initialize();
      setState(auth.token ? "authed" : "unauthed");
    };

    run();

    const unsubscribe = auth.subscribe((token) => {
      setState(token ? "authed" : "unauthed");
    });

    return unsubscribe;
  }, []);

  if (state === "checking") {
    return <div style={{ padding: 24 }}>Checking session...</div>;
  }

  if (state === "unauthed") {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  return (
    <MainLayout>
      <Outlet />
    </MainLayout>
  );
};
