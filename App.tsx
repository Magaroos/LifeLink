import React from 'react';
import { HashRouter, Routes, Route } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import LandingPage from './pages/LandingPage';
import DashboardLayout from './components/dashboard/DashboardLayout';
import AdminDashboard from './pages/dashboard/AdminDashboard';
import DonorDashboard from './pages/dashboard/DonorDashboard';
import RecipientDashboard from './pages/dashboard/RecipientDashboard';
import LoginPage from './pages/LoginPage';
import DonorRegistrationPage from './pages/DonorRegistrationPage';
import RecipientRegistrationPage from './pages/RecipientRegistrationPage';
import ProtectedRoute from './components/ProtectedRoute';
import UserManagementPage from './pages/dashboard/UserManagementPage';
import AboutUsPage from './pages/AboutUsPage';

const App: React.FC = () => {
  return (
    <AppProvider>
      <HashRouter>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/about" element={<AboutUsPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register/donor" element={<DonorRegistrationPage />} />
          <Route path="/register/recipient" element={<RecipientRegistrationPage />} />
          <Route 
            path="/dashboard" 
            element={
              <ProtectedRoute>
                <DashboardLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<AdminDashboard />} />
            <Route path="admin" element={<AdminDashboard />} />
            <Route path="user-management" element={<UserManagementPage />} />
            <Route path="donor" element={<DonorDashboard />} />
            <Route path="recipient" element={<RecipientDashboard />} />
          </Route>
        </Routes>
      </HashRouter>
    </AppProvider>
  );
};

export default App;