import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';

// Pages
import LoginPage from './pages/LoginPage';
import Dashboard from './pages/Dashboard';
import AttendancePage from './pages/AttendancePage'; // student scan page
import EditAttendance from './pages/EditAttendance';  // faculty edit page

// Auth helper
import { isTokenValid } from './auth';

// PrivateRoute for protected pages
const PrivateRoute = ({ children }) => {
  return isTokenValid() ? children : <Navigate to="/login" replace />;
};

function App() {
  return (
    <Routes>
      {/* Auto-redirect based on auth */}
      <Route
        path="/"
        element={
          isTokenValid() ? (
            <Navigate to="/dashboard" replace />
          ) : (
            <Navigate to="/login" replace />
          )
        }
      />

      {/* Public Routes */}
      <Route path="/login" element={<LoginPage />} />
      <Route path="/attendance" element={<AttendancePage />} /> {/* Students scanning QR here */}

      {/* Protected Faculty Routes */}
      <Route
        path="/dashboard"
        element={
          <PrivateRoute>
            <Dashboard />
          </PrivateRoute>
        }
      />

      <Route
        path="/edit"
        element={
          <PrivateRoute>
            <EditAttendance />
          </PrivateRoute>
        }
      />

      {/* 404 */}
      <Route path="*" element={<h2>404 - Page Not Found</h2>} />
    </Routes>
  );
}

export default App;
