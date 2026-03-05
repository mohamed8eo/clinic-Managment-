import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { track } from "@vercel/analytics"; // import Vercel Analytics

import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { LanguageProvider } from "@/contexts/LanguageContext";

import Index from "./pages/Index";
import Auth from "./pages/Auth";
import NotFound from "./pages/NotFound";
import CompleteProfile from "./pages/CompleteProfile";
import DoctorLayout from "./components/doctor/DoctorLayout";
import Dashboard from "./pages/doctor/Dashboard";
import CalendarPage from "./pages/doctor/CalendarPage";
import Patients from "./pages/doctor/Patients";
import Reports from "./pages/doctor/Reports";
import BlockTimePage from "./pages/doctor/BlockTime";
import SettingsPage from "./pages/doctor/SettingsPage";
import PatientLayout from "./components/patient/PatientLayout";
import PatientHome from "./pages/patient/Home";
import PatientAppointments from "./pages/patient/Appointments";
import BookAppointment from "./pages/patient/BookAppointment";
import BookingDetails from "./pages/patient/BookingDetails";
import FindDoctors from "./pages/patient/FindDoctors";
import MedicalHistory from "./pages/patient/MedicalHistory";
import PatientSettings from "./pages/patient/PatientSettings";
import RescheduleAppointment from "./pages/patient/RescheduleAppointment";
import { AuthGuard } from "./components/auth/AuthGuard";
import { GuestGuard } from "./components/auth/GuestGuard";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <LanguageProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <AnalyticsTracker /> {/* Pageview tracking */}
          <Routes>
            <Route
              path="/"
              element={
                <GuestGuard>
                  <Index />
                </GuestGuard>
              }
            />
            <Route
              path="/auth"
              element={
                <GuestGuard>
                  <Auth />
                </GuestGuard>
              }
            />
            <Route
              path="/auth/callback"
              element={
                <GuestGuard>
                  <Auth />
                </GuestGuard>
              }
            />
            <Route path="/complete-profile" element={<CompleteProfile />} />
            <Route
              path="/doctor"
              element={
                <AuthGuard requiredRole="doctor">
                  <DoctorLayout />
                </AuthGuard>
              }
            >
              <Route index element={<Dashboard />} />
              <Route path="calendar" element={<CalendarPage />} />
              <Route path="patients" element={<Patients />} />
              <Route path="reports" element={<Reports />} />
              <Route path="block-time" element={<BlockTimePage />} />
              <Route path="settings" element={<SettingsPage />} />
            </Route>
            <Route
              path="/patient"
              element={
                <AuthGuard requiredRole="patient">
                  <PatientLayout />
                </AuthGuard>
              }
            >
              <Route index element={<PatientHome />} />
              <Route path="appointments" element={<PatientAppointments />} />
              <Route path="appointments/:id" element={<BookingDetails />} />
              <Route path="appointments/:id/reschedule" element={<RescheduleAppointment />} />
              <Route path="book" element={<BookAppointment />} />
              <Route path="doctors" element={<FindDoctors />} />
              <Route path="history" element={<MedicalHistory />} />
              <Route path="settings" element={<PatientSettings />} />
            </Route>
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </LanguageProvider>
  </QueryClientProvider>
);

export default App;

// ------------------------------
// Analytics tracker for React Router
// ------------------------------
const AnalyticsTracker = () => {
  const location = useLocation();

  useEffect(() => {
    track("pageview", { path: location.pathname });
  }, [location]);

  return null;
};
