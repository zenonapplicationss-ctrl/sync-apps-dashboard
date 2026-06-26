import * as React from "react";
import { Link, useParams } from "react-router-dom";
import {
    IconChartBar,
    IconDashboard,
    IconListDetails,
    IconPalette,
    IconRobot,
    IconSearch,
    IconSettings,
    IconShield,
    IconTag,
    IconTicket,
    IconTrophy,
    IconHelp,
    IconLock
} from "@tabler/icons-react";
import { useAuth } from "@/contexts/AuthContext";
import api from "@/services/api";

import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
    useSidebar
} from "@/components/ui/sidebar";
import { NavMain } from "@/components/admin-panel/nav-main";
import { NavSecondary } from "@/components/admin-panel/nav-secondary";
import { NavUser } from "@/components/admin-panel/nav-user";
import { BotStatus } from "./BotStatus";

const getNavData = (botId) => ({
    user: {
        name: "AhamDev",
        email: "m@example.com",
        avatar: "https://cdn.discordapp.com/avatars/1297877065076310046/b9e8ac7782a1280b331d8846bd5ef2bf.webp?size=1024"
    },
    navGeneral: [
        {
            title: "Painel",
            url: `/dashboard/${botId}`,
            icon: IconDashboard
        },
        {
            title: "Rendimentos",
            url: `/dashboard/${botId}/rendimentos`,
            icon: IconChartBar
        }
    ],
    navManagement: [
        {
            title: "Produtos",
            url: `/dashboard/${botId}/produtos`,
            icon: IconListDetails
        },
        {
            title: "Cupons",
            url: `/dashboard/${botId}/cupons`,
            icon: IconTag,
            disabled: true
        },
        {
            title: "Sorteios",
            url: `/dashboard/${botId}/sorteios`,
            icon: IconTrophy,
            disabled: true
        }
    ],
    navSupport: [
        {
            title: "Tickets",
            url: `/dashboard/${botId}/tickets`,
            icon: IconTicket,
            disabled: true
        },

    ],
    navSystem: [
        {
            title: "Proteções",
            url: `/dashboard/${botId}/protecoes`,
            icon: IconShield
        },
        {
            title: "Automatizações",
            url: `/dashboard/${botId}/automatizacoes`,
            icon: IconRobot,
            disabled: true
        },
        {
            title: "Personalizações",
            url: `/dashboard/${botId}/personalizacoes`,
            icon: IconPalette
        },
        {
            title: "Configurações",
            url: `/dashboard/${botId}/settings`,
            icon: IconSettings
        }
    ],
    navSettingsOnly: [
        {
            title: "Configurações",
            url: `/dashboard/${botId}/settings`,
            icon: IconSettings
        }
    ],
    navAdmin: [
        {
            title: "Dashboard Admin",
            url: "/admin",
            icon: IconLock
        }
    ]
});

export function AppSidebar({ ...props }) {
    const { botId } = useParams();
    const [loading, setLoading] = React.useState(true);
    const [isConfigured, setIsConfigured] = React.useState(true);
    const { user: currentUser } = useAuth();
    const { toggleSidebar } = useSidebar();
    const data = getNavData(botId || '');

    // Handle mobile sidebar toggle
    React.useEffect(() => {
        const handleToggleSidebar = () => {
            toggleSidebar();
        };

        window.addEventListener('toggle-sidebar', handleToggleSidebar);
        return () => window.removeEventListener('toggle-sidebar', handleToggleSidebar);
    }, [toggleSidebar]);

    // Fetch bot config status
    React.useEffect(() => {
        const checkBotConfig = async () => {
            if (!botId) {
                setLoading(false);
                return;
            }

            if (botId.startsWith('fake-')) {
                setIsConfigured(true);
                setLoading(false);
                return;
            }

            try {
                const response = await api.get(`https://syncapplications.com.br/api/apps/${botId}/info`);
                const botData = response.data.application;
                setIsConfigured(botData?.bot?.configured === true);
            } catch (err) {
                console.error("Erro ao verificar config do bot:", err);
                setIsConfigured(false);
            } finally {
                setLoading(false);
            }
        };
        checkBotConfig();
    }, [botId]);

    return (
        <Sidebar collapsible="offcanvas" className="!w-[18rem] sticky top-0 h-screen border-r" {...props}>
            <SidebarHeader>
                <SidebarMenu>
                    <SidebarMenuItem className="px-2 pt-2">
                        <Link to="/my-bots" className="flex items-center gap-2 hover:opacity-80 transition-opacity">
                            <img src="https://i.imgur.com/LbETIn8.png" alt="SyncApps Logo" className="h-6 w-auto" />
                        </Link>
                    </SidebarMenuItem>
                </SidebarMenu>
                <BotStatus botId={botId} />
            </SidebarHeader>
            <SidebarContent className="scrollbar-hide">
                <div className="flex flex-col gap-2">
                    {isConfigured ? (
                        <>
                            <NavMain label="Principal" items={data.navGeneral} isLoading={loading} />
                            <NavMain label="Gerenciamento" items={data.navManagement} isLoading={loading} />
                            <NavMain label="Suporte" items={data.navSupport} isLoading={loading} />
                            <NavMain label="Sistema" items={data.navSystem} isLoading={loading} />
                        </>
                    ) : (
                        <NavMain label="Sistema" items={data.navSettingsOnly} isLoading={loading} />
                    )}
                    {currentUser?.admin && (
                        <NavMain label="Administração" items={data.navAdmin} isLoading={loading} />
                    )}
                    
                </div>
            </SidebarContent>
            <SidebarFooter>
                <BotStatus botId={botId} showSubscriptionOnly={true} />
            </SidebarFooter>
        </Sidebar>
    );
}