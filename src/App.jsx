import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import LandingPage from './pages/LandingPage';
import DashboardLayout from './layouts/DashboardLayout';
import DashboardHome from './pages/DashboardHome';
import RendimentosPage from './pages/RendimentosPage';
import TicketsPage from './pages/TicketsPage';
import ProdutosPage from './pages/ProdutosPage';
import CuponsPage from './pages/CuponsPage';
import { ProtectionsPage } from './pages/ProtectionsPage';
import ComingSoonPage from './pages/ComingSoonPage';
import NotFoundPage from './pages/NotFoundPage';

import SettingsPage from './pages/SettingsPage';
import LoginPage from './pages/LoginPage';
import PlansPage from './pages/PlansPage';
import CheckoutPage from './pages/CheckoutPage';
import MyBotsPage from './pages/MyBotsPage';
import UserSettingsPage from './pages/UserSettingsPage';
import TermsPage from './pages/TermsPage';
import RenewBotPage from './pages/RenewBotPage';
// import AutomationsPage from './pages/AutomationsPage';
import CustomizationPage from './pages/CustomizationPage';
import ProtectedRoute from './components/ProtectedRoute';
import AdminPage from './pages/AdminPage';
import { AuthProvider } from './contexts/AuthContext';
import { UnsavedChangesProvider } from './contexts/UnsavedChangesContext';

function App() {
    return (
        <AuthProvider>
            <UnsavedChangesProvider>
                <Router>
                    <Routes>
                        <Route path="/" element={<LandingPage />} />
                        <Route path="/login" element={<LoginPage />} />
                        <Route path="/plans" element={<PlansPage />} />
                        <Route path="/terms" element={<TermsPage />} />
                        <Route path="/checkout" element={<CheckoutPage />} />
                        <Route path="/my-bots" element={<ProtectedRoute><MyBotsPage /></ProtectedRoute>} />
                        <Route path="/dashboard" element={<ProtectedRoute><MyBotsPage /></ProtectedRoute>} />
                        <Route path="/settings" element={<ProtectedRoute><UserSettingsPage /></ProtectedRoute>} />
                        <Route path="/renew/:botId" element={<ProtectedRoute><RenewBotPage /></ProtectedRoute>} />
                        <Route path="/admin" element={<ProtectedRoute><DashboardLayout /></ProtectedRoute>}>
                            <Route index element={<AdminPage />} />
                            <Route path="*" element={<AdminPage />} />
                        </Route>

                        {/* Dashboard Routes */}
                        <Route path="/dashboard/:botId" element={<ProtectedRoute><DashboardLayout /></ProtectedRoute>}>
                            <Route index element={<DashboardHome />} />
                            <Route path="rendimentos" element={<RendimentosPage />} />
                            <Route path="produtos" element={<ProdutosPage />} />
                            {/* <Route path="cupons" element={<CuponsPage />} /> */}
                            {/* <Route path="tickets" element={<TicketsPage />} /> */}

                            <Route path="protecoes" element={<ProtectionsPage />} />
                            {/* <Route path="automatizacoes" element={<AutomationsPage />} /> */}
                            <Route path="personalizacoes" element={<CustomizationPage />} />
                            {/* <Route path="sorteios" element={<ComingSoonPage title="Sorteios" description="Crie e gerencie sorteios." />} /> */}
                            <Route path="settings" element={<SettingsPage />} />
                        </Route>

                        {/* 404 - Catch all unmatched routes */}
                        <Route path="*" element={<NotFoundPage />} />
                    </Routes>
                </Router>
            </UnsavedChangesProvider>
        </AuthProvider>
    );
}

export default App;
