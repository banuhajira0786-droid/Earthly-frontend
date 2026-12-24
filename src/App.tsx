import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { EarthlyProvider } from './context/EarthlyContext';
import { SmoothScroll } from './components/SmoothScroll';
import { LandingPage } from './pages/LandingPage';
import { AuthPage } from './pages/AuthPage';
import { QrEntryPage } from './pages/QrEntryPage';
import { DashboardPage } from './pages/DashboardPage';
import { AdminPortalPage } from './pages/AdminPortalPage';

export function App() {
  return (
    <EarthlyProvider>
      <BrowserRouter>
        <SmoothScroll />
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/register" element={<AuthPage mode="register" />} />
          <Route path="/login" element={<AuthPage mode="login" />} />
          <Route path="/q/:token" element={<QrEntryPage />} />
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/admin" element={<AdminPortalPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </EarthlyProvider>
  );
}

export default App;
