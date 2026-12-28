import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import DashboardPage from './pages/DashboardPage';
import CreatePrescriptionPage from './pages/CreatePrescriptionPage';
import PrescriptionDetailPage from './pages/PrescriptionDetailPage';
import TeamPage from './pages/TeamPage';
import PatientPrescriptionPage from './pages/PatientPrescriptionPage';
import AdminFacilitiesPage from './pages/AdminFacilitiesPage';
import AdminMedicationsPage from './pages/AdminMedicationsPage';
import AdminAudioPage from './pages/AdminAudioPage';
import PatientLoginPage from './pages/PatientLoginPage';
import PatientRegisterPage from './pages/PatientRegisterPage';
import PatientDashboardPage from './pages/PatientDashboardPage';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public routes */}
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/o/:token" element={<PatientPrescriptionPage />} />

          {/* Facility practitioner / responsable routes */}
          <Route element={<ProtectedRoute allowedRoles={['responsable', 'praticien']} />}>
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/prescriptions/create" element={<CreatePrescriptionPage />} />
            <Route path="/prescriptions/:id" element={<PrescriptionDetailPage />} />
          </Route>

          {/* Responsable only */}
          <Route element={<ProtectedRoute allowedRoles={['responsable']} />}>
            <Route path="/team" element={<TeamPage />} />
          </Route>

          {/* Admin only */}
          <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
            <Route path="/admin/facilities" element={<AdminFacilitiesPage />} />
            <Route path="/admin/medications" element={<AdminMedicationsPage />} />
            <Route path="/admin/audio" element={<AdminAudioPage />} />
          </Route>

          {/* Fallback */}
          <Route path="/" element={<HomePage />} />
                    <Route path="/patient/login" element={<PatientLoginPage />} />
          <Route path="/patient/register" element={<PatientRegisterPage />} />
          <Route path="/patient" element={<PatientDashboardPage />} />
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
