import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "@/services/api";
import Navbar from "@/components/Navbar";
import { Skeleton } from "@/components/ui/skeleton";

function BotCard({ bot }) {
    const navigate = useNavigate();

    if (!bot) return null;

    const name = bot.name || "Sync Bot";
    const avatar = bot.avatar || "https://cdn.discordapp.com/embed/avatars/0.png";
    const statusText = bot.configured ? "Operacional" : "Não configurado";
    const statusDotClass = bot.configured ? "bg-[#35b479] border-[#507566]" : "bg-zinc-500 border-[#272323]";
    const statusTextDotClass = bot.configured ? "bg-[#35b479]" : "bg-red-500";

    // Calcular dias restantes e progresso
    const getDaysRemaining = () => {
        if (!bot.expiresAt) return null;
        const days = Math.ceil((new Date(bot.expiresAt) - new Date()) / (1000 * 60 * 60 * 24));
        if (days <= 0) return "Expirado";
        return `${days} ${days === 1 ? 'dia' : 'dias'}`;
    };

    const getProgressWidth = () => {
        if (!bot.expiresAt) return 100;
        const days = Math.ceil((new Date(bot.expiresAt) - new Date()) / (1000 * 60 * 60 * 24));
        return Math.min(100, Math.max(0, (days / 30) * 100)); // 30 dias = 100%
    };

    const getProgressColor = () => {
        if (!bot.expiresAt) return "bg-[#5865F2]"; // Azul Discord
        const days = Math.ceil((new Date(bot.expiresAt) - new Date()) / (1000 * 60 * 60 * 24));
        if (days <= 7) return "bg-red-500";
        if (days <= 15) return "bg-yellow-500";
        return "bg-[#5865F2]"; // Azul Discord
    };

    const daysRemaining = getDaysRemaining();
    const progressWidth = getProgressWidth();
    const progressColor = getProgressColor();

    return (
        <div
            className="relative p-3 sm:p-4 rounded-[7px] border border-[#272323] w-full h-[70px] sm:h-[75px] md:h-[79px] bg-gradient-to-r from-[rgba(14,19,31,0.01)] to-[rgba(14,19,31,0.01)] select-none cursor-pointer"
            onClick={() => navigate(`/dashboard/${bot.id}`)}
        >
            <div className="absolute top-1.5 sm:top-2 right-1.5 sm:right-2">
                <span className="px-1.5 sm:px-2 py-0.5 sm:py-1 text-[#a3a3a3] text-[9px] sm:text-[10px] md:text-[11px] font-medium bg-[#1a1a1a] rounded border border-[#272323]">
                    Pro
                </span>
            </div>

            <div className="flex items-center h-full">
                <div className="relative">
                    <img
                        className="w-[45px] h-[45px] sm:w-[48px] sm:h-[48px] md:w-[51px] md:h-[51px] rounded-[5px] border border-[#272323] object-cover"
                        alt={name}
                        src={avatar}
                    />
                    <div className={`absolute bottom-[-2px] right-[-2px] w-2 sm:w-2.5 h-2 sm:h-2.5 rounded-full border ${statusDotClass}`}></div>
                </div>

                <div className="flex-1 ml-2.5 sm:ml-3 min-w-0">
                    <div className="flex items-center gap-1.5 sm:gap-2">
                        <h3 className="text-[#ffffff] font-semibold text-[11px] sm:text-[12px] md:text-[13px] truncate">{name}</h3>
                        <span className="text-[#a3a3a3] text-[9px] sm:text-[10px] md:text-[11px] font-medium flex-shrink-0">
                            
                        </span>
                    </div>

                    <div className="flex items-center gap-1.5">
                        <span className={`w-2 h-2 rounded-full ${statusTextDotClass}`} />
                        <p className="text-[#a3a3a3] text-[11px] sm:text-[12px] md:text-[14px] font-medium truncate">{statusText}</p>
                    </div>

                    <div className="flex items-center gap-1.5 sm:gap-2">
                        <div className="w-16 sm:w-20 md:w-24 bg-[#1a1a1a] rounded-full h-0.5 sm:h-1">
                            <div
                                className={`h-full rounded-full transition-all duration-300 ${progressColor}`}
                                style={{ width: `${progressWidth}%` }}
                            ></div>
                        </div>
                        <span className="text-[#a3a3a3] text-[8px] sm:text-[9px] md:text-[10px] font-medium flex-shrink-0">
                            {daysRemaining || ""}
                        </span>
                    </div>
                </div>
            </div>

            <div className="absolute bottom-1.5 sm:bottom-2 right-1.5 sm:right-2">
                <button
                    type="button"
                    className="flex items-center justify-center w-[22px] h-[20px] sm:w-[24px] sm:h-[22px] md:w-[27px] md:h-[25px] border border-[#272323] rounded"
                    onClick={(e) => {
                        e.stopPropagation();
                        navigate(`/dashboard/${bot.id}`);
                    }}
                >
                    <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="24"
                        height="24"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="w-[18px] h-[16px] sm:w-[19px] sm:h-[17px] md:w-[21px] md:h-[19px]"
                        aria-hidden="true"
                    >
                        <path d="m9 18 6-6-6-6"></path>
                    </svg>
                </button>
            </div>
        </div>
    );
}

export default function MyBotsPage() {
    const [bots, setBots] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchBots = async () => {
            try {
                const response = await api.get("/user/bots");
                setBots(Array.isArray(response.data?.bots) ? response.data.bots : []);
            } catch (error) {
                console.error("Erro ao buscar bots:", error);
                setBots([]);
            } finally {
                setLoading(false);
            }
        };
        fetchBots();
    }, []);

    return (
        <div className="min-h-screen bg-black">
            <Navbar />
            <div className="mx-auto w-[95%] max-w-[1400px] pt-24 pb-12">
                <div className="flex items-center justify-between mb-8">
                    <div>
                        <h1 className="text-2xl font-bold text-white">Meus Bots</h1>
                        <p className="text-zinc-400 text-sm mt-1">Gerencie seus bots do Discord</p>
                    </div>
                </div>

                {loading ? (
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
                ) : (!Array.isArray(bots) || bots.length === 0) ? (
                    <div className="flex flex-col items-center justify-center py-20">
                        <h2 className="text-xl font-semibold text-white mb-2">Nenhum bot encontrado</h2>
                        <p className="text-zinc-400 text-center mb-6 max-w-md">
                            Você ainda não tem nenhum bot. Crie seu primeiro bot para começar.
                        </p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {Array.isArray(bots) ? bots.map((bot) => (
                            <BotCard key={bot.id} bot={bot} />
                        )) : null}
                    </div>
                )}
            </div>
        </div>
    );
}
