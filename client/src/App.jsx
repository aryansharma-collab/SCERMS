import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Layout from './components/Layout';

// Pages
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Events from './pages/Events';
import EventDetail from './pages/EventDetail';
import CreateEvent from './pages/CreateEvent';
import Resources from './pages/Resources';
import ResourceAvailability from './pages/ResourceAvailability';
import AdminApprovals from './pages/AdminApprovals';
import AdminResources from './pages/AdminResources';
import AdminUsers from './pages/AdminUsers';
import AdminReports from './pages/AdminReports';
import NotFound from './pages/NotFound';

function AppRoutes() {
  return (
    <Routes>
      {/* Public */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* Protected */}
      <Route path="/dashboard" element={<ProtectedRoute><Layout><Dashboard /></Layout></ProtectedRoute>} />
      <Route path="/events" element={<ProtectedRoute><Layout><Events /></Layout></ProtectedRoute>} />
      <Route path="/events/create" element={<ProtectedRoute roles={['student', 'faculty']}><Layout><CreateEvent /></Layout></ProtectedRoute>} />
      <Route path="/events/:id" element={<ProtectedRoute><Layout><EventDetail /></Layout></ProtectedRoute>} />
      <Route path="/resources" element={<ProtectedRoute><Layout><Resources /></Layout></ProtectedRoute>} />
      <Route path="/resources/:id/availability" element={<ProtectedRoute><Layout><ResourceAvailability /></Layout></ProtectedRoute>} />

      {/* Admin only */}
      <Route path="/admin/approvals" element={<ProtectedRoute roles={['admin']}><Layout><AdminApprovals /></Layout></ProtectedRoute>} />
      <Route path="/admin/resources" element={<ProtectedRoute roles={['admin']}><Layout><AdminResources /></Layout></ProtectedRoute>} />
      <Route path="/admin/users" element={<ProtectedRoute roles={['admin']}><Layout><AdminUsers /></Layout></ProtectedRoute>} />
      <Route path="/admin/reports" element={<ProtectedRoute roles={['admin']}><Layout><AdminReports /></Layout></ProtectedRoute>} />

      {/* Redirects & 404 */}
      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
        <Toaster
          position="top-right"
          toastOptions={{
            style: {
              background: '#111827',
              color: '#e2e8f0',
              border: '1px solid #1e293b',
              fontSize: '13px',
            },
          }}
        />
      </AuthProvider>
    </BrowserRouter>
  );
}
