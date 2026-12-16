import { Routes, Route, Navigate } from "react-router-dom";
import Login from "../features/authentication/pages/Login.jsx";
import Register from "../features/authentication/pages/Register.jsx";
import Logout from "../features/authentication/pages/Logout.jsx";
import Dashboard from "../features/dashboard/pages/Dashboard.jsx";
import Profile from "../features/dashboard/pages/Profile.jsx";
import ProtectedRoute from "../features/authentication/components/ProtectedRoute.jsx";
import MusicLibrary from "../features/Music/MusicLibrary.jsx";
import UploadSong from "../features/Music/UploadSong.jsx";
import MoodDetection from "../features/mood-detection/pages/MoodDetection.jsx";
import MainLayout from "../components/layout/MainLayout.jsx";

const AppRoutes = () => {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/dashboard" replace />} />

      {/* Public Routes */}
      <Route path="/register" element={<Register />} />
      <Route path="/login" element={<Login />} />
      <Route path="/logout" element={<Logout />} />

      {/* Protected Routes */}
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <MainLayout>
              <Dashboard />
            </MainLayout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/music"
        element={
          <ProtectedRoute>
            <MainLayout>
              <MusicLibrary />
            </MainLayout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/upload"
        element={
          <ProtectedRoute>
            <MainLayout>
              <UploadSong />
            </MainLayout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/mood-detection"
        element={
          <ProtectedRoute>
            <MainLayout>
              <MoodDetection />
            </MainLayout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/profile"
        element={
          <ProtectedRoute>
            <MainLayout>
              <Profile />
            </MainLayout>
          </ProtectedRoute>
        }
      />

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
};

export default AppRoutes;
