import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import api from "@/services/api";
import Navbar from "@/components/Navbar";
import {
    Card,
    CardContent,
    CardDescription,
    CardFooter,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { Button } from "@heroui/react";
import { Badge } from "@/components/ui/badge";
import { Check, Zap, Shield, Sparkles } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

export default function PlansPage() {
    const { user, loading: authLoading } = useAuth();
    const navigate = useNavigate();
    const [billingCycle, setBillingCycle] = useState('monthly'); // 'monthly' or 'yearly'
    const [plans, setPlans] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!authLoading && !user) {
            navigate('/login');
            return;
        }

        const fetchPlans = async () => {
            try {
                const { data } = await api.get('https://syncapplications.com.br/info/plans');
                if (data.plans) {
                    setPlans(data.plans);
                }
            } catch (error) {
                console.error("Erro ao buscar planos:", error);
            } finally {
                // Pequeno delay para suavizar a transição se for muito rápido
                setTimeout(() => setLoading(false), 500);
            }
        };

        if (user) {
            fetchPlans();
        }
    }, [user, authLoading, navigate]);

    const handlePurchase = (planId, optionId) => {
        navigate(`/checkout?planId=${planId}&monthId=${optionId}`);
    };

    if (loading || authLoading) {
        return (
            <div className="min-h-screen bg-black overflow-x-hidden">
                <Navbar />
                <section className="relative flex flex-col gap-4 border-b border-white/5 bg-gradient-to-t from-zinc-900/50 to-black pb-24 pt-32">
                    <div className="container mx-auto z-10 mt-16 mb-4 space-y-6 px-4">
                        <div className="mx-auto max-w-7xl text-center space-y-4">
                            <Skeleton className="h-12 w-3/4 mx-auto rounded-xl" />
                            <Skeleton className="h-6 w-1/2 mx-auto rounded-lg" />
                            <Skeleton className="h-6 w-1/3 mx-auto rounded-lg" />
                        </div>
                    </div>

                    <div className="flex flex-col container mx-auto px-4">
                        <div className="flex justify-center mb-12">
                            <Skeleton className="h-10 w-40 rounded-full" />
                        </div>

                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 w-full max-w-7xl mx-auto">
                            {[1, 2, 3].map((i) => (
                                <div key={i} className="flex-1 min-w-[300px]">
                                    <div className="relative flex flex-col gap-6 rounded-3xl border border-white/5 bg-zinc-950/30 p-8 h-[600px]">
                                        <div className="space-y-3">
                                            <Skeleton className="h-8 w-1/2 rounded-lg" />
                                            <Skeleton className="h-4 w-full rounded-md" />
                                            <Skeleton className="h-4 w-3/4 rounded-md" />
                                        </div>
                                        <div className="mt-4 space-y-4">
                                            <Skeleton className="h-12 w-1/2 rounded-xl" />
                                            <Skeleton className="h-12 w-full rounded-xl" />
                                        </div>
                                        <div className="mt-8 space-y-4">
                                            {[1, 2, 3, 4, 5].map((f) => (
                                                <div key={f} className="flex items-center gap-3">
                                                    <Skeleton className="h-5 w-5 rounded-full" />
                                                    <Skeleton className="h-4 flex-1 rounded-md" />
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>
            </div>
        );
    }

    // Helper to find the price option based on cycle
    const getPriceOption = (plan, cycle) => {
        if (!plan.plans) return null;
        const targetMonths = cycle === 'monthly' ? 1 : 12;
        return plan.plans.find(p => p.months === targetMonths) || plan.plans[0];
    };

    // MANUAL DEFINITIONS FOR UI
    // Reordered: Basic, Pro (Popular), Cloud
    const uiPlans = [
        {
            key: 'basic',
            name: 'Basic',
            description: 'O ponto de partida ideal. Gerencie seu servidor de forma profissional com ferramentas essenciais de loja, tickets e proteção.',
            features: [
                'Configurar Loja',
                'Gerenciar Ticket',
                'Ver Rendimento',
                'Proteção do Servidor',
                'Configurações'
            ],
            popular: false
        },
        {
            key: 'pro',
            name: 'Pro', // Popular no meio
            description: 'Performance e controle total. Acesso completo a automações, sorteios e personalizações exclusivas para escalar seu projeto.',
            features: [
                'Configurar Loja',
                'Gerenciar Ticket',
                'SyncCloud',
                'Ver Rendimento',
                'Personalização',
                'Automações',
                'Proteção do Servidor',
                'Sorteios',
                'Configurações'
            ],
            popular: true
        },
        {
            key: 'cloud',
            name: 'Cloud',
            description: 'Poder sem limites. Hospedagem premium SyncCloud focada em alta disponibilidade e desempenho superior para seu bot.',
            features: [
                'SyncCloud'
            ],
            popular: false
        }
    ];

    return (
        <div className="min-h-screen bg-black text-white selection:bg-indigo-500/30" style={{ fontFamily: '"Inter", sans-serif' }}>
            <Navbar />

            <section className="relative flex flex-col gap-4 border-b border-white/5 bg-gradient-to-t from-zinc-900/50 to-black pb-24 pt-32" id="buy">
                <div className="container mx-auto z-10 mt-16 mb-4 space-y-6 px-4">
                    <div className="mx-auto grid max-w-7xl grid-cols-1 items-center">
                        <div className="text-center">
                            <h1 className="font-extrabold text-3xl sm:text-5xl md:text-5xl tracking-tight">
                                <span className="block text-white xl:inline">Preço acessível e <span className="rgb-wave-text">sem surpresas</span></span>
                            </h1>
                            <p className="text-base text-gray-500 sm:mx-auto sm:max-w-4xl sm:text-lg md:mt-4 md:text-xl">
                                Escolha o plano ideal e impulsione seu servidor com a Sync Apps.
                                Hospedagem premium, painel intuitivo e suporte 24/7 para sua comunidade.
                            </p>
                        </div>
                    </div>
                </div>

                <div className="flex flex-col container mx-auto px-4">
                    {/* Toggle Mensal/Anual */}
                    <div className="flex w-full flex-col justify-center gap-4 mb-12">
                        <div className="relative flex select-none items-center justify-center gap-4">
                            <span className={`font-medium text-sm transition-colors ${billingCycle === 'monthly' ? 'text-white' : 'text-gray-500'}`}>Mensal</span>
                            <button
                                type="button"
                                role="switch"
                                aria-checked={billingCycle === 'yearly'}
                                onClick={() => setBillingCycle(billingCycle === 'monthly' ? 'yearly' : 'monthly')}
                                className={`peer inline-flex h-7 w-12 shrink-0 items-center rounded-full border border-transparent shadow-sm outline-none transition-all focus-visible:border-indigo-500 focus-visible:ring-2 focus-visible:ring-indigo-500/50 disabled:cursor-not-allowed disabled:opacity-50 ${billingCycle === 'yearly' ? 'bg-indigo-600' : 'bg-zinc-700'}`}
                            >
                                <span className={`pointer-events-none block h-5 w-5 rounded-full bg-white shadow-lg ring-0 transition-transform ${billingCycle === 'yearly' ? 'translate-x-6' : 'translate-x-1'}`}></span>
                            </button>
                            <span className={`relative font-medium text-sm transition-colors ${billingCycle === 'yearly' ? 'text-white' : 'text-gray-500'}`}>
                                Anual
                                {/* <span className="absolute -top-6 -right-20 items-center gap-1.5 font-semibold transition-all bg-green-500/10 text-green-400 h-5 rounded-sm px-2 text-xs flex whitespace-nowrap border border-green-500/20">
                                    Ganhe até ~2 meses
                                </span> */}
                            </span>
                        </div>
                    </div>

                    {/* Cards Container */}
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 w-full max-w-7xl mx-auto">

                        {uiPlans.map((uiPlan) => {
                            const apiPlan = plans.find(p => p.id === uiPlan.key) || {};
                            const option = getPriceOption(apiPlan, billingCycle);
                            const price = option?.value || 0;
                            const period = option?.months;

                            // Features from API if available, fallback to UI definitions
                            const features = (apiPlan.features && apiPlan.features.length > 0)
                                ? apiPlan.features.map(f => f.title)
                                : uiPlan.features;

                            // Styles based on popularity
                            const isPopular = uiPlan.popular;
                            const containerClasses = isPopular
                                ? "border-indigo-500/30 bg-zinc-950/50 hover:border-indigo-500/60" // Popular: Blue/Indigo
                                : "border-white/10 bg-zinc-950/30 hover:border-zinc-700"; // Others: Gray/Zinc

                            const buttonClasses = isPopular
                                ? "bg-gradient-to-b from-[#5865F2] to-[#4752C4] shadow-lg shadow-indigo-500/20 text-white border-indigo-500/20 data-[hover=true]:opacity-90"
                                : "bg-zinc-800 text-white border-white/5 data-[hover=true]:bg-zinc-700 data-[hover=true]:border-white/10";


                            const checkColor = isPopular ? "text-indigo-400" : "text-gray-500";
                            const priceColor = isPopular ? "text-indigo-400" : "text-white";

                            return (
                                <div key={uiPlan.key} className="flex-1 min-w-[300px]">
                                    <div className={`relative flex flex-col gap-4 rounded-3xl border p-6 h-full backdrop-blur-sm transition-all ${containerClasses}`}>

                                        {/* Ribbon for Popular Plan */}
                                        {isPopular && (
                                            <div className="absolute top-4 right-4 bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 px-3 py-1 rounded-full text-xs font-semibold flex items-center gap-1">
                                                MAIS POPULAR
                                            </div>
                                        )}


                                        <div className="relative flex flex-col gap-1 z-10">
                                            <p className="font-bold text-white text-xl sm:text-2xl">{apiPlan.name || uiPlan.name}</p>
                                            <p className="font-normal text-gray-400 text-sm sm:text-base">
                                                {apiPlan.description || uiPlan.description}
                                            </p>
                                        </div>

                                        <div className="flex h-full flex-col gap-4 z-10 mt-4">
                                            <div className="flex flex-col justify-between gap-1">
                                                <div className="flex items-baseline gap-1">
                                                    <span className={`text-3xl font-extrabold ${priceColor}`}>
                                                        R$ {price.toFixed(2)}
                                                    </span>
                                                    <span className="text-gray-500 text-sm">
                                                        /{(!period || period === 1) ? 'mês' : `${period} meses`}
                                                    </span>
                                                </div>
                                            </div>

                                            <Button
                                                radius="lg"
                                                onPress={() => {
                                                    if (apiPlan.id && option?.id) {
                                                        handlePurchase(apiPlan.id, option.id);
                                                    } else {
                                                        console.warn("Plano API não vinculado corretamente.");
                                                    }
                                                }}
                                                className={`w-full h-12 rounded-lg font-bold transition-all border shadow-sm ${buttonClasses}`}
                                            >
                                                Assinar Agora
                                            </Button>

                                            {/* Features List */}
                                            <div className="flex flex-col gap-3 text-sm text-gray-300 mt-4">
                                                {features.map((feat, idx) => (
                                                    <div key={idx} className="flex items-center gap-3">
                                                        <Check className={`w-4 h-4 shrink-0 ${checkColor}`} />
                                                        <span>{feat}</span>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}

                    </div>
                </div>
            </section>
        </div>
    );
}
