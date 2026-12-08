import { Suspense, lazy } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { MotionConfig } from "framer-motion";
import { AuthProvider } from "./context/AuthContext";
import { ThemeProvider } from "./context/ThemeContext";
import NavBar from "./components/NavBar";
import ProtectedRoute from "./components/ProtectedRoute";
import LoginPage from "./pages/LoginPage";
import BookAppointmentPage from "./pages/BookAppointmentPage";
import MyAppointmentsPage from "./pages/MyAppointmentsPage";

const DoctorPanel = lazy(() => import("./pages/DoctorPanel"));

function App() {
  return (
    <ThemeProvider>
      <MotionConfig reducedMotion="user">
        <AuthProvider>
          <BrowserRouter>
            <div className="app-shell">
              <div className="bg-decor" aria-hidden="true">
                <div className="bg-grid" />
                <div className="blob blob-1" />
                <div className="blob blob-2" />
              </div>

              <NavBar />

              <main className="main-content">
                <Suspense
                  fallback={
                    <div className="page-container">
                      <div className="skeleton-grid">
                        <div className="skeleton-card" />
                        <div className="skeleton-card" />
                        <div className="skeleton-card" />
                      </div>
                    </div>
                  }
                >
                  <Routes>
                    <Route path="/" element={<LoginPage />} />
                    <Route
                      path="/book"
                      element={
                        <ProtectedRoute>
                          <BookAppointmentPage />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/my-appointments"
                      element={
                        <ProtectedRoute>
                          <MyAppointmentsPage />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/doctor"
                      element={
                        <ProtectedRoute allowedRoles={["doctor"]}>
                          <DoctorPanel />
                        </ProtectedRoute>
                      }
                    />
                    <Route path="*" element={<Navigate to="/" replace />} />
                  </Routes>
                </Suspense>
              </main>
            </div>
          </BrowserRouter>
        </AuthProvider>
      </MotionConfig>
    </ThemeProvider>
  );
}

export default App;
