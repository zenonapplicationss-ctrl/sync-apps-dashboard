import React, { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@heroui/react';

export default function NotFoundPage() {
    const navigate = useNavigate();

    useEffect(() => {
        document.title = 'Sync Apps';
    }, []);

    return (
        <div className="min-h-screen bg-black text-white flex items-center justify-center relative overflow-hidden">
            <style>{`
                @keyframes float {
                    0%, 100% { transform: translateY(0px) rotate(0deg); }
                    25% { transform: translateY(-20px) rotate(1deg); }
                    50% { transform: translateY(-10px) rotate(-1deg); }
                    75% { transform: translateY(-15px) rotate(0.5deg); }
                }
                @keyframes pulse-glow {
                    0%, 100% { opacity: 0.3; transform: scale(1); }
                    50% { opacity: 0.8; transform: scale(1.1); }
                }
                @keyframes twinkle {
                    0%, 100% { opacity: 0.2; transform: scale(1); }
                    50% { opacity: 1; transform: scale(1.5); }
                }
                @keyframes fadeInUp {
                    from { opacity: 0; transform: translateY(30px); }
                    to { opacity: 1; transform: translateY(0); }
                }
                .float { animation: float 6s ease-in-out infinite; }
                .pulse-glow { animation: pulse-glow 3s ease-in-out infinite; }
                .twinkle { animation: twinkle 2s ease-in-out infinite; }
                .fade-in-up { animation: fadeInUp 0.8s ease-out forwards; opacity: 0; }
                .fade-in-up-1 { animation-delay: 0.1s; }
                .fade-in-up-2 { animation-delay: 0.3s; }
                .fade-in-up-3 { animation-delay: 0.5s; }
                .fade-in-up-4 { animation-delay: 0.7s; }
            `}</style>

            {/* Background Elements */}
            <div className="absolute inset-0">
                {/* Grid Background */}
                <div className="absolute inset-0 opacity-[0.03]" style={{
                    backgroundImage: `linear-gradient(rgba(255, 255, 255, 0.5) 1px, transparent 1px),
                                      linear-gradient(90deg, rgba(255, 255, 255, 0.5) 1px, transparent 1px)`,
                    backgroundSize: '50px 50px'
                }}></div>


            </div>

            {/* Main Content */}
            <div className="relative z-10 text-center max-w-2xl mx-auto px-6">
                {/* Error Message */}
                <div className="mb-8 fade-in-up">
                    <h2 className="text-4xl md:text-5xl font-bold mb-6 bg-gradient-to-r from-white to-gray-400 bg-clip-text text-transparent">
                        Página não encontrada
                    </h2>
                    <p className="text-xl text-gray-400 max-w-md mx-auto leading-relaxed">
                        Ops! A página que você está procurando não existe ou foi movida para outro lugar.
                    </p>
                </div>

                {/* Action Buttons */}
                <div className="flex flex-col sm:flex-row gap-4 justify-center items-center fade-in-up fade-in-up-1">
                    <Button
                        onPress={() => navigate('/')}
                        className="bg-[#5865F2] text-white font-bold data-[hover=true]:bg-[#4752C4] shadow-lg shadow-indigo-500/20 rounded-xl px-6"
                        size="lg"
                    >
                        <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                        </svg>
                        Voltar ao Início
                    </Button>

                    <Button
                        onPress={() => navigate(-1)}
                        variant="bordered"
                        className="border-zinc-700 text-zinc-300 font-bold rounded-xl data-[hover=true]:bg-zinc-800 data-[hover=true]:text-white data-[hover=true]:border-zinc-600 px-6"
                        size="lg"
                    >
                        <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                        </svg>
                        Voltar
                    </Button>
                </div>

                {/* Additional Info */}
                <div className="mt-12 fade-in-up fade-in-up-3">
                    <p className="text-sm text-gray-600">
                        Se você acredita que isso é um erro, entre em contato com nosso{' '}
                        <a
                            href="https://discord.gg/syncapps"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-gray-400 hover:text-white transition-colors underline underline-offset-2"
                        >
                            suporte
                        </a>
                    </p>
                </div>
            </div>

            {/* Logo in corner */}
            <div className="absolute top-6 left-6 fade-in-up">
                <Link to="/" className="hover:opacity-80 transition-opacity">
                    <img src="https://i.imgur.com/LbETIn8.png" alt="Sync Apps" className="h-8 w-auto object-contain" />
                </Link>
            </div>
        </div>
    );
}