// App.js - UPDATED with AreaNames + role-protected On Boarding User route
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import { AuthProvider } from "./contexts/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";
import Layout from "./components/Layout";
import Login from "./components/Login";
import Dashboard from "./pages/Dashboard";
import NetworkMap from "./pages/NetworkMap";
import Locations from "./pages/Locations";
import Hubs from "./pages/Hubs";
import AreaNames from "./pages/AreaNames";
import Services from "./pages/Services";
import ServiceTypes from "./pages/ServiceTypes";
import OnBoardingUser from "./pages/OnBoardingUser";
import "./App.css";
import MapProvider from "./components/Map/MapProvider";
import { Outlet } from "react-router-dom";
import useUserStore from "./store/adminStore";

function ProtectedLayout() {
  return (
    <ProtectedRoute>
      <Layout>
        <Outlet />
      </Layout>
    </ProtectedRoute>
  );
}

const AdminRoute = ({ children }) => {
  const user = useUserStore((state) => state.user);
  const isAdmin = user?.role === "admin";
  if (!isAdmin) {
    // Not an admin — bounce back to the dashboard (or swap for a
    // dedicated "/unauthorized" page if you have one).
    return <Navigate to="/dashboard" replace />;
  }
  return children;
};

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="App">
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/" element={<Navigate to="/dashboard" replace />} />

            {/* Protected Routes */}
            <Route element={<ProtectedLayout />}>
              <Route path="/dashboard" element={<Dashboard />} />
              <Route
                path="/network-map"
                element={
                  <MapProvider>
                    <NetworkMap />
                  </MapProvider>
                }
              />
              <Route path="/locations" element={<Locations />} />
              <Route path="/hubs" element={<Hubs />} />
              <Route path="/area-names" element={<AreaNames />} />
              <Route path="/services" element={<Services />} />
              <Route path="/service-types" element={<ServiceTypes />} />
              {/* ✅ NEW: On Boarding User Route — admin only */}
              <Route
                path="/onboarding-user"
                element={
                  <AdminRoute>
                    <OnBoardingUser />
                  </AdminRoute>
                }
              />
            </Route>
          </Routes>
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;