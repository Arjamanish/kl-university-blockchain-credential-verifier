import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import { Navbar } from './components/layout/Navbar';
import { Footer } from './components/layout/Footer';
import { LandingPage } from './pages/LandingPage';
import { AdminPortal } from './pages/AdminPortal';
import { StudentWallet } from './pages/StudentWallet';
import { EmployerVerifier } from './pages/EmployerVerifier';
import { CapstoneAudit } from './pages/CapstoneAudit';

export const App: React.FC = () => {
  return (
    <AppProvider>
      <BrowserRouter>
        <div className="min-h-screen flex flex-col bg-[#0b1326] text-[#dae2fd] relative selection:bg-[#e9c349]/30 selection:text-[#ffe088]">
          <Navbar />
          <div className="flex-1">
            <Routes>
              <Route path="/" element={<LandingPage />} />
              <Route path="/admin" element={<AdminPortal />} />
              <Route path="/student" element={<StudentWallet />} />
              <Route path="/wallet" element={<StudentWallet />} />
              <Route path="/verifier" element={<EmployerVerifier />} />
              <Route path="/audit" element={<CapstoneAudit />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </div>
          <Footer />
        </div>
      </BrowserRouter>
    </AppProvider>
  );
};

export default App;
