import React from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { Bell, CheckCircle, DollarSign } from 'lucide-react';
import { Button } from '@heroui/react';

const FeaturesNotifications = () => {
    const { scrollYProgress } = useScroll();

    // Parallax logic:
    // Cards on Left (1 and 3) -> Move Right (positive x)
    // Cards on Right (2 and 4) -> Move Left (negative x)

    const xLeft1 = useTransform(scrollYProgress, [0, 1], [-100, 100]); // Starts slightly left, moves right
    const xRight1 = useTransform(scrollYProgress, [0, 1], [100, -100]); // Starts slightly right, moves left
    const xLeft2 = useTransform(scrollYProgress, [0, 1], [-150, 150]); // Different speed for variety
    const xRight2 = useTransform(scrollYProgress, [0, 1], [150, -150]);

    // Applying to elements by converting divs to motion.div and adding style={{ x: x... }}
    return (
        <section style={{
            padding: '8rem 0',
            backgroundColor: '#050505',
            position: 'relative',
            overflow: 'hidden'
        }}>
            <div className="mx-auto px-4" style={{
                display: 'flex',
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '4rem',
                width: '100%',
                maxWidth: '1450px',
                flexWrap: 'wrap'
            }}>

                {/* Texto */}
                <motion.div
                    style={{ flex: 1, minWidth: '300px' }}
                    initial={{ opacity: 0, x: -50 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.8, ease: "easeOut" }}
                    viewport={{ once: true, margin: "-100px" }}
                >
                    <div style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.5rem',
                        marginBottom: '2rem',
                        color: '#888'
                    }}>
                        <Bell size={20} />
                        <span style={{ fontSize: '0.875rem', fontWeight: 500 }}>Notificações | SyncApps</span>
                    </div>

                    <h2 style={{
                        fontSize: 'clamp(2.5rem, 5vw, 4rem)',
                        fontWeight: 700,
                        lineHeight: 1.1,
                        marginBottom: '1.5rem',
                        color: '#fff'
                    }}>
                        Acompanhe suas vendas <br />
                        <span className="rgb-wave-text">em tempo real</span>.
                    </h2>



                    <p style={{
                        fontSize: '1rem',
                        color: '#888',
                        lineHeight: 1.7,
                        marginBottom: '2.5rem',
                        maxWidth: '500px'
                    }}>
                        Transforme a hospedagem dos seus bots com a nossa plataforma líder. Garantimos desempenho e confiabilidade superiores, proporcionando uma experiência de hospedagem de alta qualidade e sem complicações para todas as suas necessidades.
                    </p>

                    <Button
                        as="a"
                        href="#services"
                        variant="bordered"
                        className="bg-white/5 border-white/15 text-white font-medium rounded-xl data-[hover=true]:bg-white/10 data-[hover=true]:border-white/30 data-[hover=true]:-translate-y-1 data-[hover=true]:scale-[1.02] transition-all"
                        size="lg"
                    >
                        Explore mais
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="ml-2">
                            <path d="M5 12h14M12 5l7 7-7 7" />
                        </svg>
                    </Button>
                </motion.div>

                {/* Visual / Mockup */}
                <motion.div
                    style={{ flex: 1, minWidth: '300px', display: 'flex', justifyContent: 'center' }}
                    initial={{ opacity: 0, x: 50 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.8, ease: "easeOut", delay: 0.2 }}
                    viewport={{ once: true, margin: "-100px" }}
                >
                    {/* Cards Flutuantes de Notificação */}
                    <div className="w-full lg:w-[500px] relative lg:ml-20">

                        {/* Card 1 (Left) */}
                        <motion.div style={{ x: xLeft1 }} className="flex justify-between items-start mb-5">
                            <div className="w-full max-w-[360px] h-[90px]">
                                <div className="rounded-[15px] w-full max-w-[360px] h-[90px] relative" style={{ background: 'linear-gradient(90deg, rgb(0, 0, 0) 0%, rgb(20, 20, 20) 50%, rgb(10, 10, 10) 100%)', opacity: 0.7, boxShadow: 'rgba(0, 0, 0, 0.25) 0px 4px 4px 0px', transform: 'translateX(0px) scale(1)', transition: '0.5s cubic-bezier(0.34, 1.56, 0.64, 1)' }}>
                                    <div className="flex items-center w-full h-full px-5">
                                        <div className="w-full flex items-center gap-4">
                                            <div className="rounded-[14px] w-[65px] h-[65px] flex items-center justify-center flex-shrink-0">
                                                <img src="https://i.imgur.com/LbETIn8.png" alt="Sync" className="w-[50px] h-[50px] object-contain" />
                                            </div>
                                            <div className="flex flex-col gap-1">
                                                <div className="text-gray-300 text-left font-sans text-[11px] font-medium">Venda realizada</div>
                                                <div className="text-white text-left font-sans text-base font-medium">Nitro Gaming</div>
                                                <div className="text-gray-500 text-left font-sans text-[9px] font-medium">Hoje as 11:33</div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </motion.div>

                        {/* Card 2 (Right) */}
                        <motion.div style={{ x: xRight1 }} className="flex justify-end items-start mb-5">
                            <div className="w-full max-w-[330px] h-[80px]">
                                <div className="rounded-[12px] w-full max-w-[330px] h-[80px] relative" style={{ background: 'linear-gradient(135deg, rgb(0, 0, 0) 0%, rgb(25, 25, 25) 100%)', opacity: 0.8, boxShadow: 'rgba(0, 0, 0, 0.3) 0px 3px 3px 0px', filter: 'blur(0.5px)', transform: 'translateX(0px) scale(1)', transition: '0.5s cubic-bezier(0.34, 1.56, 0.64, 1)' }}>
                                    <div className="flex items-center w-full h-full px-4">
                                        <div className="w-full flex items-center gap-3">
                                            <div className="rounded-[10px] w-[50px] h-[50px] flex items-center justify-center flex-shrink-0">
                                                <img src="https://i.imgur.com/LbETIn8.png" alt="Sync" className="w-[38px] h-[38px] object-contain" />
                                            </div>
                                            <div className="flex flex-col gap-0.5">
                                                <div className="text-gray-300 text-left font-sans text-[10px] font-medium">Venda realizada</div>
                                                <div className="text-white text-left font-sans text-sm font-medium">Plano VIP</div>
                                                <div className="text-gray-500 text-left font-sans text-[8px] font-medium">Hoje as 15:42</div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </motion.div>

                        {/* Card 3 (Left) */}
                        <motion.div style={{ x: xLeft2 }} className="flex justify-start items-start mb-5">
                            <div className="w-full max-w-[380px] h-[85px]">
                                <div className="rounded-[16px] w-full max-w-[380px] h-[85px] relative" style={{ background: 'linear-gradient(45deg, rgb(0, 0, 0) 0%, rgb(15, 15, 15) 50%, rgb(5, 5, 5) 100%)', opacity: 0.75, boxShadow: 'rgba(0, 0, 0, 0.2) 0px 5px 5px 0px', filter: 'blur(1px)', transform: 'translateY(0px) scale(1)', transition: '0.5s cubic-bezier(0.34, 1.56, 0.64, 1)' }}>
                                    <div className="flex items-center w-full h-full px-5">
                                        <div className="w-full flex items-center gap-4">
                                            <div className="rounded-[18px] w-[60px] h-[60px] flex items-center justify-center flex-shrink-0">
                                                <img src="https://i.imgur.com/LbETIn8.png" alt="Sync" className="w-[45px] h-[45px] object-contain" />
                                            </div>
                                            <div className="flex flex-col gap-1">
                                                <div className="text-gray-300 text-left font-sans text-[11px] font-medium">Venda realizada</div>
                                                <div className="text-white text-left font-sans text-base font-medium">Pacote Completo</div>
                                                <div className="text-gray-500 text-left font-sans text-[9px] font-medium">Hoje as 09:15</div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </motion.div>

                        {/* Card 4 (Right) */}
                        <motion.div style={{ x: xRight2 }} className="flex justify-end items-start">
                            <div className="w-full max-w-[300px] h-[75px]">
                                <div className="rounded-[10px] w-full max-w-[300px] h-[75px] relative" style={{ background: 'linear-gradient(225deg, rgb(0, 0, 0) 0%, rgb(30, 30, 30) 100%)', opacity: 0.85, boxShadow: 'rgba(0, 0, 0, 0.35) 0px 2px 2px 0px', filter: 'blur(1.5px)', transform: 'translateX(0px) translateY(0px) scale(1)', transition: '0.5s cubic-bezier(0.34, 1.56, 0.64, 1)' }}>
                                    <div className="flex items-center w-full h-full px-4">
                                        <div className="w-full flex items-center gap-3">
                                            <div className="rounded-[8px] w-[45px] h-[45px] flex items-center justify-center flex-shrink-0">
                                                <img src="https://i.imgur.com/LbETIn8.png" alt="Sync" className="w-[32px] h-[32px] object-contain" />
                                            </div>
                                            <div className="flex flex-col gap-0.5">
                                                <div className="text-gray-300 text-left font-sans text-[9px] font-medium">Venda realizada</div>
                                                <div className="text-white text-left font-sans text-sm font-medium">Boost Mensal</div>
                                                <div className="text-gray-500 text-left font-sans text-[7px] font-medium">Hoje as 18:20</div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </motion.div>

                    </div>
                </motion.div>

            </div>
        </section>
    );
};

// Pequeno ícone de bot para o mockup
const Bot = ({ size, color }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 2a2 2 0 0 1 2 2v2a2 2 0 0 1-2 2a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2Z" />
        <rect width="20" height="14" x="2" y="8" rx="2" />
        <path d="M6 12h0" />
        <path d="M18 12h0" />
    </svg>
);

export default FeaturesNotifications;
