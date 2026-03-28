import { Navigate, Route, Routes } from "react-router-dom";
import { AppShell } from "./components/AppShell";
import { RequireAuth } from "./components/RequireAuth";
import { RequireRole } from "./components/RequireRole";
import { Dashboard } from "./pages/Dashboard";
import { Landing } from "./pages/Landing";
import { Login } from "./pages/Login";
import { Notifications } from "./pages/Notifications";
import { Operations } from "./pages/Operations";
import { TenantRequests } from "./pages/TenantRequests";
import { VendorJobs } from "./pages/VendorJobs";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<Login />} />
      <Route
        path="/app"
        element={
          <RequireAuth>
            <AppShell />
          </RequireAuth>
        }
      >
        <Route index element={<Dashboard />} />
        <Route
          path="requests"
          element={
            <RequireRole allow={["tenant"]}>
              <TenantRequests />
            </RequireRole>
          }
        />
        <Route
          path="operations"
          element={
            <RequireRole allow={["manager", "admin"]}>
              <Operations />
            </RequireRole>
          }
        />
        <Route
          path="notifications"
          element={
            <RequireRole allow={["manager", "admin"]}>
              <Notifications />
            </RequireRole>
          }
        />
        <Route
          path="jobs"
          element={
            <RequireRole allow={["vendor"]}>
              <VendorJobs />
            </RequireRole>
          }
        />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
