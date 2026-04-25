// src/App.jsx
import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { LanguageProvider } from './context/LanguageContext';
import { NotificationProvider } from './context/NotificationContext';
import { Toaster } from 'react-hot-toast';
import LandingPage from './pages/Landing';
import LoginPage from './pages/Login';
import OnboardingPage from './pages/Onboarding';
import VolunteerDashboard from './pages/volunteer/Dashboard';
import OrganizerDashboard from './pages/organizer/Dashboard';
import ChatBot from './components/ai/ChatBot';
import ProtectedRoute from './components/common/ProtectedRoute';
import { useAuth } from './context/AuthContext';

const AppRoutes = () => {
  const { user, loading } = useAuth()

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0a0f1e] flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-[#4f8ef7] border-t-transparent rounded-full animate-spin mx-auto mb-4"/>
          <p className="text-[#8b97b8]">Loading...</p>
        </div>
      </div>
    )
  }

  return (
    <>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={user ? <Navigate to={user.role === 'organizer' ? '/organizer' : '/volunteer'} /> : <LoginPage />} />
        <Route path="/onboarding" element={user ? <OnboardingPage /> : <Navigate to="/login" />} />
        <Route path="/volunteer/*" element={<ProtectedRoute><VolunteerDashboard /></ProtectedRoute>} />
        <Route path="/organizer/*" element={<ProtectedRoute requiredRole="organizer"><OrganizerDashboard /></ProtectedRoute>} />
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
      {user && <ChatBot />}
    </>
  );
};

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <LanguageProvider>
          <NotificationProvider>
            <Toaster position="bottom-right" toastOptions={{
              style: { background: '#1a2540', border: '1px solid rgba(255,255,255,0.1)', color: '#e8edf8' },
            }} />
            <AppRoutes />
          </NotificationProvider>
        </LanguageProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
