import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Layout from './components/Layout';

// Vistas
import Login from './views/Login';
import Register from './views/Register';
import EmployeeChat from './views/EmployeeChat';
import EmployeeCheckin from './views/EmployeeCheckin';
import EmployeeSurvey from './views/EmployeeSurvey';
import AdminDashboard from './views/AdminDashboard';
import AdminAlerts from './views/AdminAlerts';
import AdminDepartments from './views/AdminDepartments';

// Componente para redirección inicial inteligente
const RootRedirect = () => {
  const { user } = useAuth();
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  return user.rol === 'colaborador' 
    ? <Navigate to="/chat" replace /> 
    : <Navigate to="/admin/dashboard" replace />;
};

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          {/* Rutas Públicas */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Rutas Protegidas del Colaborador */}
          <Route
            path="/chat"
            element={
              <ProtectedRoute allowedRoles={['colaborador']}>
                <Layout>
                  <EmployeeChat />
                </Layout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/checkin"
            element={
              <ProtectedRoute allowedRoles={['colaborador']}>
                <Layout>
                  <EmployeeCheckin />
                </Layout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/encuesta"
            element={
              <ProtectedRoute allowedRoles={['colaborador']}>
                <Layout>
                  <EmployeeSurvey />
                </Layout>
              </ProtectedRoute>
            }
          />

          {/* Rutas Protegidas de Administración / RRHH */}
          <Route
            path="/admin/dashboard"
            element={
              <ProtectedRoute allowedRoles={['administrador', 'rrhh']}>
                <Layout>
                  <AdminDashboard />
                </Layout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/alertas"
            element={
              <ProtectedRoute allowedRoles={['administrador', 'rrhh']}>
                <Layout>
                  <AdminAlerts />
                </Layout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/departamentos"
            element={
              <ProtectedRoute allowedRoles={['administrador', 'rrhh']}>
                <Layout>
                  <AdminDepartments />
                </Layout>
              </ProtectedRoute>
            }
          />

          {/* Redirección Inicial e Historial de Rutas */}
          <Route path="/" element={<RootRedirect />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
