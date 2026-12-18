import { Suspense, lazy } from "react";
import { BrowserRouter as Router, Routes, Route, Outlet, Navigate } from "react-router-dom";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import ProtectedRoute from "./components/ProtectedRoute";
import ErrorBoundary from "./components/ErrorBoundary";
import LoadingSpinner from "./components/LoadingSpinner";
import NotFound from "./components/NotFound";
import { ToastProvider } from "./components/Toast";

const Home = lazy(() => import("./dashboard/Home"));
const Dashboard = lazy(() => import("./dashboard/Dashboard"));
const Profile = lazy(() => import("./user/Profile"));
const Calendar = lazy(() => import("./kalender/Calendar"));
const Cloud = lazy(() => import("./cloud/Cloud"));
const Collaboration = lazy(() => import("./kolaborasi/Collaboration"));
const AdminDashboard = lazy(() => import("./admin/AdminDashboard"));

function MainLayout() {
  return (
    <div className="app-wrapper">
      <div className="app">
        <Navbar />
        <main className="main-content">
          <Outlet />
        </main>
        <Footer variant="aplikasi" />
      </div>
    </div>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ToastProvider>
        <Router>
          <Suspense fallback={<LoadingSpinner fullPage text="Memuat halaman..." />}>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/login" element={<Navigate to="/?auth=login" replace />} />
              <Route path="/register" element={<Navigate to="/?auth=register" replace />} />

              <Route element={<MainLayout />}>
                <Route
                  path="/dashboard"
                  element={
                    <ProtectedRoute allowedRoles={["user", "admin"]}>
                      <Dashboard />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/profile"
                  element={
                    <ProtectedRoute allowedRoles={["user", "admin"]}>
                      <Profile />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/calendar"
                  element={
                    <ProtectedRoute allowedRoles={["user", "admin"]}>
                      <Calendar />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/cloud"
                  element={
                    <ProtectedRoute allowedRoles={["user", "admin"]}>
                      <Cloud />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/collaboration"
                  element={
                    <ProtectedRoute allowedRoles={["user", "admin"]}>
                      <Collaboration />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/admin"
                  element={
                    <ProtectedRoute allowedRoles={["admin"]}>
                      <AdminDashboard />
                    </ProtectedRoute>
                  }
                />
                <Route path="*" element={<NotFound />} />
              </Route>
            </Routes>
          </Suspense>
        </Router>
      </ToastProvider>
    </ErrorBoundary>
  );
}

export default App;
