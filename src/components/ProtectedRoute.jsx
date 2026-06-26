import React, { useState, useEffect } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from '../contexts/AuthContext';
import api from '../services/api';
import Navbar from './Navbar';
import { Skeleton } from './ui/skeleton';
import { SidebarProvider } from './ui/sidebar';

const ProtectedRoute = ({ children }) => {
    const { user, authLoading } = useAuth();
    const location = useLocation();
    const [checkingPlan, setCheckingPlan] = useState(true);

    useEffect(() => {
        const verifyPlan = async () => {
            if (!user) {
                setCheckingPlan(false);
                return;
            }

            try {
                const response = await api.get('/user/bots');
                const bots = response.data?.bots || [];
                
                // Check if user has any active bots or plan
                const hasValidPlan = bots.length > 0 || user.admin;
                
                // Allow access to settings page even without bots
                const isSettingsPage = location.pathname.startsWith('/settings');
                
                if (!hasValidPlan && !location.pathname.startsWith('/plans') && !isSettingsPage) {
                    // Redirect to plans if no valid plan
                    window.location.href = '/plans';
                }
            } catch (error) {
                console.error("Error verifying plan:", error);
            } finally {
                setCheckingPlan(false);
            }
        };

        if (!authLoading) {
            verifyPlan();
        }
    }, [user, authLoading]);

    if (authLoading || checkingPlan) {
        return (
            <SidebarProvider
                defaultOpen={false}
                style={{
                    "--sidebar-width": "18rem",
                    "--header-height": "4rem"
                }}
            >
                <div className="min-h-screen bg-background w-full">
                    <Navbar isDashboard={location.pathname.startsWith('/dashboard/')} />
                    <div className="mx-auto w-[95%] max-w-[1400px] pt-24 pb-12">
                        <div className="flex items-center justify-between mb-8">
                            <div>
                                <Skeleton className="h-8 w-32 mb-2 bg-zinc-800" />
                                <Skeleton className="h-4 w-48 bg-zinc-800" />
                            </div>
                        </div>
                        <div className="relative p-3 sm:p-4 rounded-[7px] border border-[#272323] w-full h-[70px] sm:h-[75px] md:h-[79px] bg-gradient-to-r from-[rgba(14,19,31,0.01)] to-[rgba(14,19,31,0.01)]">
                            <div className="flex items-center h-full gap-3">
                                <Skeleton className="w-[45px] h-[45px] sm:w-[48px] sm:h-[48px] md:w-[51px] md:h-[51px] rounded-[5px] bg-zinc-800" />
                                <div className="flex-1 space-y-2">
                                    <Skeleton className="h-3 w-40 bg-zinc-800" />
                                    <Skeleton className="h-2 w-24 bg-zinc-800" />
                                    <Skeleton className="h-1 w-28 bg-zinc-800" />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </SidebarProvider>
        );
    }

    // COMENTADO PARA TESTES - Verificação de login
    // if (!user) {
    //     return <Navigate to="/login" state={{ from: location }} replace />;
    // }

    return children;
};

export default ProtectedRoute;