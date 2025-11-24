import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
// import LoginPage from "../pages/LoginPage";
import Layout from "../components/layout";
// import PrivateRoute from "../features/auth-guard/PrivateRoute";
import DashboardPage from "../pages/DashboardPage";
import EmRecharge from "../pages/EmRecharge";
import EpayRecharge from "../pages/EpayRecharge";
import Reports from "../pages/Reports";
export default function AppRoutes() {
  return (
    <BrowserRouter basename="/ReportsReact">
          <Routes>
            {/* <Route element={<PrivateRoute />}> */}
            <Route path="/" element={<Navigate to="/Reports?type=master-rtr" replace />} />

              <Route  element={<Layout />}>
                 <Route path="/Reports" element={<Reports />} />
                <Route path="dashboard" element={<DashboardPage />} />
                 {/* <Route path="/LoginPage" element={<LoginPage />} /> */}
                  <Route path="EmRecharge/:networkId" element={<EmRecharge />} />
                 <Route path="EpayRecharge/:networkId" element={<EpayRecharge />} />
               </Route>
            {/* </Route> */}
            
            {/* <Route path="*" element={<LoginPage />} /> */}
        </Routes>
    </BrowserRouter>
  );
}
