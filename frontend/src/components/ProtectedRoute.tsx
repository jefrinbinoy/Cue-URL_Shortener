import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

interface ProtectedRouteProps {
  children: React.ReactNode;
  isAuthenticated?: boolean;
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
  children,
}) => {
  const location = useLocation();
  const { user, loading, authError, retrySessionCheck } = useAuth();

  if (loading) {
    return <div className="min-h-screen bg-slate-50" aria-label="Checking session" />;
  }

  if (authError) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 p-4">
        <div className="w-full max-w-sm rounded-xl border border-red-200 bg-white p-5 text-center">
          <p className="text-sm text-red-700">{authError}</p>
          <button type="button" onClick={() => void retrySessionCheck()} className="mt-4 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white">
            Try again
          </button>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return <>{children}</>;
};