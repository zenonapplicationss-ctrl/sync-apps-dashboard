import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/app-sidebar";
import Navbar from "@/components/Navbar";
import { Outlet } from "react-router-dom";
import { UnsavedChangesProvider } from "../contexts/UnsavedChangesContext"; // Keep this!
import UnsavedChangesBanner from '../components/UnsavedChangesBanner';
import PageTransition from '@/components/PageTransition';

export default function DashboardLayout() {
    return (
        <SidebarProvider
            defaultOpen={false}
            style={{
                "--sidebar-width": "18rem",
                "--header-height": "4rem"
            }}
        >
            <AppSidebar />
            <SidebarInset>
                <Navbar isDashboard={true} />
                <div className="flex flex-1 flex-col gap-4 p-4 lg:gap-6 lg:p-6 max-w-7xl mx-auto w-full" style={{ position: 'relative' }}>
                    <UnsavedChangesBanner />
                    <PageTransition>
                        <Outlet />
                    </PageTransition>
                </div>
            </SidebarInset>
        </SidebarProvider>
    )
}
