import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import ForgotPasswordPage from './pages/ForgotPasswordPage';
import ResetPasswordPage from './pages/ResetPasswordPage';
import PatientLoginPage from './pages/PatientLoginPage';
import PatientRegisterPage from './pages/PatientRegisterPage';
import PatientDashboardPage from './pages/PatientDashboardPage';
import PatientPrescriptionPage from './pages/PatientPrescriptionPage';
import PatientMedicationsPage from './pages/PatientMedicationsPage';
import DashboardPage from './pages/DashboardPage';
import CreatePrescriptionPage from './pages/CreatePrescriptionPage';
import PrescriptionDetailPage from './pages/PrescriptionDetailPage';
import TeamPage from './pages/TeamPage';
import PharmaciePage from './pages/PharmaciePage';
import AdminLoginPage from './pages/AdminLoginPage';
import AdminFacilitiesPage from './pages/AdminFacilitiesPage';
import AdminMedicationsPage from './pages/AdminMedicationsPage';
import AdminAudioPage from './pages/AdminAudioPage';
import AdminStampsPage from './pages/AdminStampsPage';
import AdminSimulationPage from './pages/AdminSimulationPage';
import AdminUsersPage from './pages/AdminUsersPage';
import SettingsPage from './pages/SettingsPage';
import RoleGuard from './components/RoleGuard';
import AdminShortcut from './components/AdminShortcut';

export default function App() {
  return (
    <BrowserRouter>
      <AdminShortcut />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />
        <Route path="/admin-login" element={<AdminLoginPage />} />

        <Route path="/patient/login" element={<PatientLoginPage />} />
        <Route path="/patient/register" element={<PatientRegisterPage />} />
        <Route path="/patient" element={<RoleGuard allow={['patient']}><PatientDashboardPage /></RoleGuard>} />
        <Route path="/o/:token" element={<PatientPrescriptionPage />} />
        <Route path="/o/:token/medicaments" element={<PatientMedicationsPage />} />

        <Route path="/dashboard" element={<RoleGuard allow={['responsable', 'praticien']}><DashboardPage /></RoleGuard>} />
        <Route path="/prescriptions/create" element={<RoleGuard allow={['responsable', 'praticien']}><CreatePrescriptionPage /></RoleGuard>} />
        <Route path="/prescriptions/:id" element={<RoleGuard allow={['responsable', 'praticien']}><PrescriptionDetailPage /></RoleGuard>} />
        <Route path="/team" element={<RoleGuard allow={['responsable']}><TeamPage /></RoleGuard>} />
        <Route path="/pharmacie" element={<RoleGuard allow={['responsable', 'praticien']}><PharmaciePage /></RoleGuard>} />
        <Route path="/parametres" element={<RoleGuard allow={['admin', 'responsable', 'praticien', 'patient']}><SettingsPage /></RoleGuard>} />

        <Route path="/admin/facilities" element={<RoleGuard allow={['admin']}><AdminFacilitiesPage /></RoleGuard>} />
        <Route path="/admin/medications" element={<RoleGuard allow={['admin']}><AdminMedicationsPage /></RoleGuard>} />
        <Route path="/admin/audio" element={<RoleGuard allow={['admin']}><AdminAudioPage /></RoleGuard>} />
        <Route path="/admin/stamps" element={<RoleGuard allow={['admin']}><AdminStampsPage /></RoleGuard>} />
        <Route path="/admin/simulation" element={<RoleGuard allow={['admin']}><AdminSimulationPage /></RoleGuard>} />
        <Route path="/admin/users" element={<RoleGuard allow={['admin']}><AdminUsersPage /></RoleGuard>} />

        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  );
}