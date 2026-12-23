import { Navigate, Outlet, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Layout from './components/Layout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Employees from './pages/Employees';
import Users from './pages/Users';

function Protected() {
  const { loggedIn } = useAuth();
  return loggedIn ? <Layout /> : <Navigate to="/login" replace />;
}
function AdministratorOnly() {
  const { user } = useAuth();
  return user?.role === 'Administrator' ? <Outlet /> : <Navigate to="/dashboard" replace />;
}
function AppRoutes() {
  const { loggedIn } = useAuth();
  return <Routes>
    <Route path="/login" element={loggedIn ? <Navigate to="/dashboard" replace /> : <Login />} />
    <Route element={<Protected />}>
      <Route path="/dashboard" element={<Dashboard />} />
      <Route path="/employees" element={<Employees />} />
      <Route element={<AdministratorOnly />}><Route path="/users" element={<Users />} /></Route>
    </Route>
    <Route path="/" element={<Navigate to="/dashboard" replace />} />
    <Route path="*" element={<Navigate to="/dashboard" replace />} />
  </Routes>;
}
export default function App() {
  return <AuthProvider><AppRoutes /></AuthProvider>;
}
