import React, { useContext } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { AppContext } from '../context/AppContext';

interface ProtectedRouteProps {
  children: React.ReactElement;
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children }) => {
  const context = useContext(AppContext);
  const location = useLocation();

  if (context?.isLoading) {
    return <div className="flex justify-center items-center h-screen text-lg font-semibold">Authenticating...</div>;
  }

  if (!context?.loggedInUser) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return children;
};

export default ProtectedRoute;