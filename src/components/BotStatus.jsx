import React, { useState, useEffect } from "react";
import {
    IconPlayerPlay,
    IconPlayerStop,
    IconRotateClockwise2,
    IconLoader2,
    IconRobot
} from "@tabler/icons-react";
import { Link } from "react-router-dom";
import { Button } from "@heroui/react";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import api from "../services/api";

export function BotStatus({ botId, showSubscriptionOnly = false }) {
    const [loading, setLoading] = useState(true);
    const [botData, setBotData] = useState(null);
    const [actionLoading, setActionLoading] = useState(null);

    const isFakeBot = botId?.startsWith('fake-');

    const fetchBotInfo = async () => {
        if (!botId) {
            setLoading(false);
            return;
        }

        if (isFakeBot) {
            setBotData({
                name: "eyo",
                info: {
                    name: "eyo",
                    imageUrl: "https://cdn.discordapp.com/embed/avatars/0.png"
                },
                bot: {
                    id: "123456789012345678",
                    configured: true
                },
                hosting: {
                    status: "running",
                    memory: "512MB"
                },
                expiresAt: new Date(Date.now() + 25 * 24 * 60 * 60 * 1000).toISOString()
            });
            setLoading(false);
            return;
        }

        try {
            const response = await api.get(`https://syncapplications.com.br/api/apps/${botId}/info`);
            setBotData(response.data.application);
        } catch (error) {
            console.error("Erro ao buscar info do bot:", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchBotInfo();
        if (!isFakeBot) {
            const interval = setInterval(fetchBotInfo, 10000);
            return () => clearInterval(interval);
        }
    }, [botId, isFakeBot]);

    const handleAction = async (action) => {
        if (isFakeBot) return;
        setActionLoading(action);
        try {
            await api.post(`https://syncapplications.com.br/api/apps/${botId}/${action}`);
            await fetchBotInfo();
        } catch (error) {
            console.error(`Erro ao ${action} o bot:`, error);
        } finally {
            setActionLoading(null);
        }
    };

    const renderSkeleton = () => (
        <div className="flex flex-col gap-3 p-4 border-b">
            <div className="flex items-center gap-3">
                <Skeleton className="h-10 w-10 rounded-lg" />
                <div className="space-y-1.5 flex-1">
                    <Skeleton className="h-4 w-2/3" />
                    <Skeleton className="h-3 w-1/2" />
                </div>
            </div>
            <div className="flex gap-2">
                <Skeleton className="h-8 flex-1 rounded-xl" />
                <Skeleton className="h-8 flex-1 rounded-xl" />
                <Skeleton className="h-8 flex-1 rounded-xl" />
            </div>
            <Skeleton className="h-8 w-full rounded-md" />
        </div>
    );

    const isConfigured = botData?.bot?.configured;

    if (loading) {
        if (!showSubscriptionOnly) return renderSkeleton();
        // Don't return early for subscription-only, let it show skeleton
    }

    if (!botId || !botData || !botData?.bot?.configured) {
        if (!botId) return null;
        if (showSubscriptionOnly) {
            // Show subscription skeleton even if not configured
            return (
                <div className="p-3 border-t border-zinc-800 bg-sidebar">
                    <div className="p-1 rounded-xl">
                        <div className="h-1 w-full bg-zinc-800 rounded-full overflow-hidden">
                            <div className="h-full w-1/3 rounded-full bg-zinc-700 animate-pulse" />
                        </div>
                        <div className="flex justify-between items-center mt-2">
                            <Skeleton className="h-3 w-20 bg-zinc-800" />
                            <Skeleton className="h-6 w-12 bg-zinc-800 rounded-lg" />
                        </div>
                    </div>
                </div>
            );
        }

        return (
            <div className="flex flex-col gap-4 p-4 border-b">
                <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-lg bg-zinc-800 flex items-center justify-center border border-zinc-700/50 overflow-hidden">
                        <img
                            src={botData?.info?.imageUrl || "https://cdn.discordapp.com/embed/avatars/0.png"}
                            alt="Bot Logo"
                            className="h-full w-full object-cover"
                        />
                    </div>
                    <div className="flex flex-col overflow-hidden">
                        <span className="font-semibold text-sm text-zinc-300 truncate">{botData?.info?.name || botData?.name || "Sem Nome"}</span>
                        <span className="text-[10px] text-zinc-500 font-medium">PENDENTE</span>
                    </div>
                </div>
                <div className="flex gap-2">
                    <Button
                        size="sm"
                        variant="flat"
                        className="h-8 flex-1 bg-zinc-800/30 text-zinc-600 gap-1.5 px-2"
                        isDisabled
                    >
                        <IconPlayerPlay className="h-3.5 w-3.5" />
                        <span className="text-[11px]">Ligar</span>
                    </Button>
                    <Button
                        size="sm"
                        variant="flat"
                        className="h-8 flex-1 bg-zinc-800/30 text-zinc-600 gap-1.5 px-2"
                        isDisabled
                    >
                        <IconRotateClockwise2 className="h-3.5 w-3.5" />
                        <span className="text-[11px]">Reset</span>
                    </Button>
                </div>
                <Link
                    to={`/dashboard/${botId}/settings`}
                    className="text-[10px] text-primary hover:text-primary/80 transition-colors text-center font-medium py-1"
                >
                    CONFIGURAR BOT AGORA →
                </Link>

                {botData.expiresAt && (
                    <div className="flex flex-col gap-1 mt-1">
                        <div className="flex justify-between items-center text-[10px]">
                            <span className="text-zinc-500 uppercase font-bold tracking-wider">Assinatura</span>
                            <span className="text-zinc-400">
                                {new Date(botData.expiresAt).toLocaleDateString("pt-BR")}
                            </span>
                        </div>
                        <div className="h-1 w-full bg-zinc-800 rounded-full overflow-hidden">
                            <div
                                className={`h-full rounded-full transition-all duration-500 ${(() => {
                                    const days = Math.ceil((new Date(botData.expiresAt) - new Date()) / (1000 * 60 * 60 * 24));
                                    if (days <= 7) return "bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.4)]";
                                    if (days <= 15) return "bg-yellow-500 shadow-[0_0_8px_rgba(234,179,8,0.4)]";
                                    return "bg-[#5865F2] shadow-[0_0_8px_rgba(88,101,242,0.4)]"; // Azul Discord
                                })()
                                    }`}
                                style={{
                                    width: `${Math.min(100, Math.max(0, (Math.ceil((new Date(botData.expiresAt) - new Date()) / (1000 * 60 * 60 * 24)) / 30) * 100))}%`
                                }}
                            />
                        </div>
                        <div className="text-[10px] font-medium text-zinc-500 flex justify-between items-center">
                            <span>{(() => {
                                const days = Math.ceil((new Date(botData.expiresAt) - new Date()) / (1000 * 60 * 60 * 24));
                                if (days <= 0) return "Expirado";
                                return `Faltam ${days} ${days === 1 ? 'dia' : 'dias'}`;
                            })()}</span>
                            <Link to={botId ? `/renew/${botId}` : "/plans"} className="text-primary hover:underline uppercase text-[9px] font-bold">Renovar</Link>
                        </div>
                    </div>
                )}
            </div>
        );
    }

    if (showSubscriptionOnly) {
        // Always show the subscription container
        return (
            <div className="p-3 border-t border-zinc-800 bg-sidebar">
                <div className="p-1 rounded-xl">
                    {loading || !botData?.expiresAt ? (
                        <>
                            <div className="h-1 w-full bg-zinc-800 rounded-full overflow-hidden">
                                <div className="h-full w-1/3 rounded-full bg-zinc-700 animate-pulse" />
                            </div>
                            <div className="flex justify-between items-center mt-2">
                                <Skeleton className="h-3 w-20 bg-zinc-800" />
                                <Skeleton className="h-6 w-12 bg-zinc-800 rounded-lg" />
                            </div>
                        </>
                    ) : (
                        <>
                            <div className="h-1 w-full bg-zinc-800 rounded-full overflow-hidden">
                                <div
                                    className={`h-full rounded-full transition-all duration-500 ${(() => {
                                        const days = Math.ceil((new Date(botData.expiresAt) - new Date()) / (1000 * 60 * 60 * 24));
                                        if (days <= 7) return "bg-red-500";
                                        if (days <= 15) return "bg-yellow-500";
                                        return "bg-[#5865F2]"; // Azul Discord
                                    })()
                                        }`}
                                    style={{
                                        width: `${Math.min(100, Math.max(0, (Math.ceil((new Date(botData.expiresAt) - new Date()) / (1000 * 60 * 60 * 24)) / 30) * 100))}%`
                                    }}
                                />
                            </div>
                            <div className="flex justify-between items-center mt-2">
                                <span className="text-xs font-medium text-[#8b8b8bff]"> {/* #8b8b8bff */}
                                    {(() => {
                                        const days = Math.ceil((new Date(botData.expiresAt) - new Date()) / (1000 * 60 * 60 * 24));
                                        if (days <= 0) return "Expirado";
                                        return `${days} ${days === 1 ? 'dia restante' : 'dias restantes'}`;
                                    })()}
                                </span>
                                {botId && (
                                    <Link to={`/renew/${botId}`} className="text-xs text-white bg-zinc-800 hover:bg-zinc-700 px-2 py-0.5 rounded-lg transition-colors font-medium">
                                        Renovar
                                    </Link>
                                )}
                            </div>
                        </>
                    )}
                </div>
            </div>
        );
    }

    const isOnline = botData.hosting?.status === "running";
    const canStart = isConfigured;

    return (
        <>
        {!showSubscriptionOnly && (
        <div className="flex flex-col gap-4 p-4 border-b">
            <div className="flex items-center gap-3">
                <div className="relative">
                    <img
                        src={botData.info?.imageUrl || "https://cdn.discordapp.com/embed/avatars/0.png"}
                        alt={botData.name}
                        className="h-10 w-10 rounded-lg object-cover bg-zinc-800"
                    />
                    <div className={`absolute -bottom-1 -right-1 h-3 w-3 rounded-full border-2 border-zinc-950 ${isOnline ? "bg-green-500" : "bg-zinc-500"}`} />
                </div>
                <div className="flex flex-col overflow-hidden">
                    <span className="font-semibold text-sm text-white truncate">{botData.info?.name || botData.name}</span>
                    <span className="text-[10px] text-zinc-500 truncate">ID: {botData.bot?.id || "Não definido"}</span>
                </div>
            </div>

            <div className="flex items-center gap-2">
                <Button
                    size="sm"
                    variant="flat"
                    className="h-8 flex-1 bg-zinc-800/30 hover:bg-zinc-800/40 text-zinc-400 gap-1.5 px-2 border-0 disabled:opacity-50 disabled:bg-zinc-900/50 disabled:text-zinc-600 rounded-lg"
                    isDisabled={isOnline || !canStart || actionLoading === 'start'}
                    isLoading={actionLoading === 'start'}
                    onPress={() => handleAction('start')}
                >
                    {actionLoading !== 'start' && <IconPlayerPlay className="h-3.5 w-3.5" />}
                    <span className="text-[11px]">Ligar</span>
                </Button>

                <Button
                    size="sm"
                    variant="flat"
                    className="h-8 flex-1 bg-zinc-800/30 hover:bg-zinc-800/40 text-zinc-400 gap-1.5 px-2 border-0 disabled:opacity-50 disabled:bg-zinc-900/50 disabled:text-zinc-600 rounded-lg"
                    isDisabled={!isOnline || actionLoading === 'restart'}
                    isLoading={actionLoading === 'restart'}
                    onPress={() => handleAction('restart')}
                >
                    {actionLoading !== 'restart' && <IconRotateClockwise2 className="h-3.5 w-3.5" />}
                    <span className="text-[11px]">Reset</span>
                </Button>

                <Button
                    size="sm"
                    variant="flat"
                    className="h-8 flex-1 bg-zinc-800/30 hover:bg-zinc-800/40 text-zinc-400 gap-1.5 px-2 border-0 disabled:opacity-50 disabled:bg-zinc-900/50 disabled:text-zinc-600 rounded-lg"
                    isDisabled={!isOnline || actionLoading === 'stop'}
                    isLoading={actionLoading === 'stop'}
                    onPress={() => handleAction('stop')}
                >
                    {actionLoading !== 'stop' && <IconPlayerStop className="h-3.5 w-3.5" />}
                    <span className="text-[11px]">Parar</span>
                </Button>
            </div>

            <Link
                to={`https://discord.com/oauth2/authorize?client_id=${botData.bot?.id}&permissions=8&integration_type=0&scope=bot+applications.commands`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full"
            >
                <Button
                    size="sm"
                    variant="bordered"
                    className="w-full h-8 bg-zinc-800/30 hover:bg-zinc-800/40 text-zinc-400 gap-2 border-0 rounded-lg"
                >
                    <IconRobot className="h-3.5 w-3.5" />
                    <span className="text-[11px]">Adicionar Bot no Servidor</span>
                </Button>
            </Link>

        </div>
        )}
        </>
    );
}
