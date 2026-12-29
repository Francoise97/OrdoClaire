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
import DashboardPage from './pages/DashboardPage';
import CreatePrescriptionPage from './pages/CreatePrescriptionPage';
import PrescriptionDetailPage from './pages/PrescriptionDetailPage';
import TeamPage from './pages/TeamPage';
import PharmaciePage from './pages/PharmaciePage';
import AdminFacilitiesPage from './pages/AdminFacilitiesPage';
import AdminMedicationsPage from './pages/AdminMedicationsPage';
import AdminAudioPage from './pages/AdminAudioPage';
import AdminPrescriptionsPage from './pages/AdminPrescriptionsPage';
import AdminStampsPage from './pages/AdminStampsPage';
import AdminSimulationPage from './pages/AdminSimulationPage';
import PatientMedicationsPage from './pages/PatientMedicationsPage';
import SettingsPage from './pages/SettingsPage';
import AdminLoginPage from './pages/AdminLoginPage';
import AdminShortcut from './components/AdminShortcut';
import AdminUsersPage from './pages/AdminUsersPage';

export default function App() {
  return (
    <BrowserRouter>
      <AdminShortcut />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/admin-login" element={<AdminLoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />

        <Route path="/patient/login" element={<PatientLoginPage />} />
        <Route path="/patient/register" element={<PatientRegisterPage />} />
        <Route path="/patient" element={<PatientDashboardPage />} />
        <Route path="/o/:token" element={<PatientPrescriptionPage />} />
          <Route path="/o/:token/medicaments" element={<PatientMedicationsPage />} />

        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/parametres" element={<SettingsPage />} />
        <Route path="/prescriptions/create" element={<CreatePrescriptionPage />} />
        <Route path="/prescriptions/:id" element={<PrescriptionDetailPage />} />
        <Route path="/team" element={<TeamPage />} />
        <Route path="/pharmacie" element={<PharmaciePage />} />

        <Route path="/admin/facilities" element={<AdminFacilitiesPage />} />
        <Route path="/admin/medications" element={<AdminMedicationsPage />} />
        <Route path="/admin/audio" element={<AdminAudioPage />} />
        <Route path="/admin/prescriptions" element={<AdminPrescriptionsPage />} />
        <Route path="/admin/users" element={<AdminUsersPage />} />
        <Route path="/admin/stamps" element={<AdminStampsPage />} />
        <Route path="/admin/simulation" element={<AdminSimulationPage />} />

        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  );
}