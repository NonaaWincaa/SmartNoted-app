import React from "react";
import { BrowserRouter as Router, Routes, Route, useLocation } from "react-router-dom";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import ProtectedRoute from "./components/ProtectedRoute";
import Home from "./dashboard/Home";
import Dashboard from "./dashboard/Dashboard";
import Login from "./auth/Login";
import Register from "./auth/Register";
import Profile from "./user/Profile";
import Calendar from "./kalender/Calendar";
import Cloud from "./cloud/Cloud";
import Collaboration from "./kolaborasi/Collaboration";
import AdminDashboard from "./admin/AdminDashboard";

function AppContent() {
  const location = useLocation();
  const hideNavbarPaths = ["/", "/login", "/register"];
  const showNavbar = !hideNavbarPaths.includes(location.pathname);

  return (
    <div className="app-wrapper">
      <div className="app">
        {showNavbar && <Navbar />}
        <main className="main-content">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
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
            </Routes>
          </main>
          <Footer />
        </div>
      </div>
  );
}

function App() {
  return (
    <Router>
      <AppContent />
    </Router>
  );
}

export default App;
