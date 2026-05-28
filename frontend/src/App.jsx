import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import Setup from './pages/public/Setup';

// ── Layouts ───────────────────────────────────────────────────
import PublicLayout    from './layouts/PublicLayout';
import AdminLayout     from './layouts/AdminLayout';
import EmployeeLayout  from './layouts/EmployeeLayout';

// ── Pages publiques ───────────────────────────────────────────
import Home           from './pages/public/Home';
import LoginAdmin     from './pages/public/LoginAdmin';
import LoginEmployee  from './pages/public/LoginEmployee';
import Register       from './pages/public/Register';
import ChangePassword from './pages/public/ChangePassword';

// ── Pages admin ───────────────────────────────────────────────
import AdminDashboard      from './pages/admin/Dashboard';
import AdminRegistrations  from './pages/admin/Registrations';
import AdminEmployees      from './pages/admin/Employees';
import AdminLeaves         from './pages/admin/Leaves';
import AdminReports        from './pages/admin/Reports';
import AdminSettings       from './pages/admin/Settings';

// ── Pages employé ─────────────────────────────────────────────
import EmployeeDashboard   from './pages/employee/Dashboard';
import EmployeeAttendance  from './pages/employee/Attendance';
import EmployeeLeaves      from './pages/employee/Leaves';
import EmployeeSettings    from './pages/employee/Settings';


// ── Composant garde de route ──────────────────────────────────
const ProtectedRoute = ({ children, requiredRole, allowFirstLoginChange = false }) => {
  const { isLoggedIn, user, loading, isFirstLogin } = useAuth();

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-slate-900">
        <div className="text-white text-xl">Chargement...</div>
      </div>
    );
  }

  if (!isLoggedIn) {
    const dest = requiredRole === 'admin' ? '/login/admin' : '/login';
    return <Navigate to={dest} replace />;
  }

  if (requiredRole && user?.role !== requiredRole) {
    const dest = requiredRole === 'admin' ? '/login/admin' : '/login';
    return <Navigate to={dest} replace />;
  }

  // 🔥 Forcer l'employé en première connexion vers la page de changement de mot de passe
  if (
    requiredRole === 'employee' &&
    isFirstLogin &&
    !allowFirstLoginChange
  ) {
    return <Navigate to="/employee/change-password" replace />;
  }

  return children;
};


// ── Composant redirection si déjà connecté ────────────────────
const GuestRoute = ({ children }) => {
  const { isLoggedIn, user, loading } = useAuth();

  if (loading) return null;

  if (isLoggedIn) {
    return user?.role === 'admin'
      ? <Navigate to="/admin/dashboard" replace />
      : <Navigate to="/employee/dashboard" replace />;
  }

  return children;
};


export default function App() {
  return (
    <Routes>

      {/* ── Routes publiques ─────────────────────────── */}
      <Route element={<PublicLayout />}>
        <Route
          path="/"
          element={
            <GuestRoute>
              <Home />
            </GuestRoute>
          }
        />
        <Route
          path="/login"
          element={
            <GuestRoute>
              <LoginEmployee />
            </GuestRoute>
          }
        />
        <Route
          path="/login/admin"
          element={
            <GuestRoute>
              <LoginAdmin />
            </GuestRoute>
          }
        />
        <Route
          path="/register"
          element={
            <GuestRoute>
              <Register />
            </GuestRoute>
          }
        />
        <Route
          path="/setup"
          element={
            <GuestRoute>
              <Setup />
            </GuestRoute>
          }
        />
      </Route>

      {/* ── Changement de mot de passe (1ère connexion employé) ─ */}
      <Route
        path="/employee/change-password"
        element={
          <ProtectedRoute requiredRole="employee" allowFirstLoginChange={true}>
            <ChangePassword />
          </ProtectedRoute>
        }
      />

      {/* ── Routes admin ─────────────────────────────── */}
      <Route
        element={
          <ProtectedRoute requiredRole="admin">
            <AdminLayout />
          </ProtectedRoute>
        }
      >
        <Route path="/admin/dashboard"     element={<AdminDashboard />} />
        <Route path="/admin/registrations" element={<AdminRegistrations />} />
        <Route path="/admin/employees"     element={<AdminEmployees />} />
        <Route path="/admin/leaves"        element={<AdminLeaves />} />
        <Route path="/admin/reports"       element={<AdminReports />} />
        <Route path="/admin/settings"      element={<AdminSettings />} />
        {/* Redirection par défaut admin */}
        <Route path="/admin" element={<Navigate to="/admin/dashboard" replace />} />
      </Route>

      {/* ── Routes employé ───────────────────────────── */}
      <Route
        element={
          <ProtectedRoute requiredRole="employee">
            <EmployeeLayout />
          </ProtectedRoute>
        }
      >
        <Route path="/employee/dashboard"  element={<EmployeeDashboard />} />
        <Route path="/employee/attendance" element={<EmployeeAttendance />} />
        <Route path="/employee/leaves"     element={<EmployeeLeaves />} />
        <Route path="/employee/settings"   element={<EmployeeSettings />} />
        {/* Redirection par défaut employé */}
        <Route path="/employee" element={<Navigate to="/employee/dashboard" replace />} />
      </Route>

      {/* ── Route 404 ────────────────────────────────── */}
      <Route
        path="*"
        element={
          <div className="flex flex-col items-center justify-center h-screen bg-slate-900 text-white">
            <h1 className="text-6xl font-bold text-blue-500">404</h1>
            <p className="text-xl mt-4">Page introuvable</p>
            <a
              href="/"
              className="mt-6 px-6 py-2 bg-blue-600 rounded-lg hover:bg-blue-700"
            >
              Retour à l'accueil
            </a>
          </div>
        }
      />
    </Routes>
  );
}