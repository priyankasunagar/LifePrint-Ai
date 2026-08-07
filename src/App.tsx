import { useEffect } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from '@/context/AuthContext';
import { seedIfEmpty } from '@/lib/seed';
import { LandingPage } from '@/pages/LandingPage';
import { LoginPage } from '@/pages/LoginPage';
import { DashboardLayout } from '@/components/DashboardLayout';
import { DashboardPage } from '@/pages/DashboardPage';
import { RegisterPatientPage } from '@/pages/RegisterPatientPage';
import { EmergencySearchPage } from '@/pages/EmergencySearchPage';
import { PatientDetailsPage } from '@/pages/PatientDetailsPage';
import { AdminPanelPage } from '@/pages/AdminPanelPage';

export default function App() {
  useEffect(() => {
    seedIfEmpty();
  }, []);

  return (
    <AuthProvider>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route element={<DashboardLayout />}>
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/register" element={<RegisterPatientPage />} />
          <Route path="/emergency" element={<EmergencySearchPage />} />
          <Route path="/admin" element={<AdminPanelPage />} />
          <Route path="/patients/:id" element={<PatientDetailsPage />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AuthProvider>
  );
}
