import React, { useState } from 'react';
import { Button } from '@heroui/react';
import { useNavigate, Link } from 'react-router-dom';
import { Loader2 } from 'lucide-react';

export default function LoginPage() {
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleDiscordLogin = async () => {
        setLoading(true);
        try {
            const backendUrl = import.meta.env.VITE_API_URL || 'https://syncapplications.com.br';
            const response = await fetch(`${backendUrl}/auth/login`, { credentials: 'include' });
            const json = await response.json();
            if (json.authUrl) {
                window.location.href = json.authUrl;
            }
        } catch (error) {
            console.error('Erro ao iniciar login:', error);
            setLoading(false);
        }
    };

    return (
        <div className="flex min-h-screen bg-black text-white justify-center xl:justify-normal items-center xl:items-stretch overflow-hidden">
            <style>{`
                @keyframes fadeIn {
                    from { opacity: 0; transform: translateY(20px); }
                    to { opacity: 1; transform: translateY(0); }
                }
                @keyframes pulse-soft {
                    0%, 100% { opacity: 0.3; transform: scale(1); }
                    50% { opacity: 0.8; transform: scale(1.05); }
                }
                @keyframes float {
                    0%, 100% { transform: translateY(0px) translateX(0px); }
                    25% { transform: translateY(-15px) translateX(5px); }
                    50% { transform: translateY(-5px) translateX(-5px); }
                    75% { transform: translateY(-20px) translateX(3px); }
                }
                @keyframes orbit {
                    from { transform: rotate(0deg) translateX(150px) rotate(0deg); }
                    to { transform: rotate(360deg) translateX(150px) rotate(-360deg); }
                }
                @keyframes orbit-reverse {
                    from { transform: rotate(360deg) translateX(200px) rotate(-360deg); }
                    to { transform: rotate(0deg) translateX(200px) rotate(0deg); }
                }

                @keyframes moveGradient {
                    0% { transform: translate(-50%, -50%) rotate(0deg); }
                    100% { transform: translate(-50%, -50%) rotate(360deg); }
                }
                @keyframes twinkle {
                    0%, 100% { opacity: 0.2; transform: scale(1); }
                    50% { opacity: 1; transform: scale(1.5); }
                }
                @keyframes dash {
                    to { stroke-dashoffset: 0; }
                }
                @keyframes ripple {
                    0% { transform: scale(0.8); opacity: 0.5; }
                    100% { transform: scale(2.5); opacity: 0; }
                }
                .fade-in-1 { animation: fadeIn 0.8s ease-out forwards; opacity: 0; }
                .fade-in-2 { animation: fadeIn 0.8s ease-out 0.15s forwards; opacity: 0; }
                .fade-in-3 { animation: fadeIn 0.8s ease-out 0.3s forwards; opacity: 0; }
                .fade-in-4 { animation: fadeIn 0.8s ease-out 0.45s forwards; opacity: 0; }

                .float { animation: float 8s ease-in-out infinite; }
                .orbit { animation: orbit 20s linear infinite; }
                .orbit-reverse { animation: orbit-reverse 25s linear infinite; }

                .twinkle { animation: twinkle 2s ease-in-out infinite; }
                .gradient-rotate { animation: moveGradient 15s linear infinite; }
                .line-grow {
                    width: 0;
                    animation: lineGrow 1.2s ease-out 0.6s forwards;
                }
                @keyframes lineGrow {
                    to { width: 5rem; }
                }
                .ripple {
                    animation: ripple 3s ease-out infinite;
                }
            `}</style>

            {/* Esquerda - Formulário de Login */}
            <div className="flex w-full flex-col items-center justify-center px-6 sm:w-[450px] xl:w-[500px] xl:px-12 border-r-0 xl:border-r border-white/5 relative z-10 bg-black">
                {/* Botão Voltar ao Início */}
                {/* <div className="absolute bottom-6 left-6">
                    <Link
                        to="/"
                        className="flex items-center gap-1.5 text-gray-400 hover:text-white transition-colors duration-200 text-xs font-medium group"
                    >
                        <svg className="w-3 h-3 transition-transform duration-200 group-hover:-translate-x-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                        </svg>
                        Voltar ao Início
                    </Link>
                </div> */}


                <div className="w-full max-w-[340px]">
                    <div className="mb-8 text-center sm:text-left">
                        <Link to="/" className="hover:opacity-80 transition-opacity inline-block mb-8 fade-in-1">
                            <img src="https://i.imgur.com/LbETIn8.png" alt="Sync" className="h-9 w-auto object-contain mx-auto" />
                        </Link>
                        <h2 className="text-2xl font-bold tracking-tight text-white mb-2 fade-in-2">Entrar com Discord</h2>
                        <p className="text-gray-500 text-sm fade-in-3">Continue com sua conta do Discord</p>
                    </div>

                    <div className="fade-in-4 relative">
                        <Button
                            className="w-full bg-[#5865F2] text-white font-medium rounded-xl data-[hover=true]:bg-[#4752C4] data-[hover=true]:-translate-y-1 data-[hover=true]:scale-[1.02] data-[disabled=true]:bg-gray-600 transition-all border border-[#5865F2] disabled:opacity-60 disabled:cursor-not-allowed"
                            onPress={handleDiscordLogin}
                            disabled={loading}
                            size="lg"
                        >
                            {loading ? (
                                <div className="flex items-center justify-center gap-2">
                                    <Loader2 className="h-5 w-5 animate-spin" />
                                    <span>Conectando...</span>
                                </div>
                            ) : (
                                'Entrar com Discord'
                            )}
                        </Button>
                    </div>

                    <p className="mt-5 text-center sm:text-left text-xs text-gray-600 fade-in-4">
                        Ao continuar, você concorda com nossos{' '}
                        <a href="/terms" className="text-gray-400 hover:text-white transition-colors underline underline-offset-2">Termos de Serviço</a>
                        
                    </p>


                </div>
            </div>

            {/* Direita - Design Animado */}
            <div className="hidden xl:flex xl:flex-1 relative overflow-hidden bg-[#030303] items-center justify-center">


                {/* Grid de fundo */}
                <div className="absolute inset-0 opacity-[0.02]" style={{
                    backgroundImage: `linear-gradient(rgba(255, 255, 255, 0.5) 1px, transparent 1px),
                                      linear-gradient(90deg, rgba(255, 255, 255, 0.5) 1px, transparent 1px)`,
                    backgroundSize: '60px 60px'
                }}></div>

                {/* Conteúdo central */}
                <div className="relative z-10 max-w-xl w-full px-12 text-center flex flex-col items-center justify-center">
                    <div className="flex items-center justify-center gap-4 text-gray-600 text-xs font-medium tracking-[0.3em] uppercase mb-8">
                        <div className="h-[1px] bg-gradient-to-r from-transparent to-white/40 line-grow"></div>
                        <span className="fade-in-2">Sync Applications</span>
                        <div className="h-[1px] bg-gradient-to-l from-transparent to-white/40 line-grow"></div>
                    </div>

                    <h3 className="text-4xl font-bold text-white mb-6 tracking-tight fade-in-3">
                        Potencialize seu Discord
                    </h3>

                    <p className="text-lg text-gray-500 max-w-md mx-auto leading-relaxed mb-12 fade-in-4">
                        A plataforma completa para criar, configurar e escalar suas aplicações com infraestrutura premium.
                    </p>

                    {/* <div className="flex gap-10 text-sm text-gray-500 fade-in-4">
                        <div className="flex items-center gap-2 group cursor-default">
                            <div className="w-2 h-2 rounded-full bg-green-500"></div>
                            <span className="group-hover:text-white transition-colors duration-300">99.9% Uptime</span>
                        </div>
                        <div className="flex items-center gap-2 group cursor-default">
                            <div className="w-2 h-2 rounded-full bg-blue-500" style={{ animationDelay: '0.5s' }}></div>
                            <span className="group-hover:text-white transition-colors duration-300">Suporte 24/7</span>
                        </div>
                        <div className="flex items-center gap-2 group cursor-default">
                            <div className="w-2 h-2 rounded-full bg-purple-500" style={{ animationDelay: '1s' }}></div>
                            <span className="group-hover:text-white transition-colors duration-300">Setup Rápido</span>
                        </div>
                    </div> */}
                </div>
            </div>
        </div>
    );
}