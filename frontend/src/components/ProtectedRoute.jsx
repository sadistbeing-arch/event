import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function ProtectedRoute() {
  const { organization, loading } = useAuth();

  if (loading) {
    return <p>Loading...</p>;
  }

  return organization ? <Outlet /> : <Navigate to="/login" replace />;
}