import React, { useRef } from 'react';
import { Bot } from 'lucide-react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { Button } from '@heroui/react';

const HeroSecondary = () => {
    const sectionRef = useRef(null);
    const { scrollYProgress } = useScroll({
        target: sectionRef,
        offset: ["start end", "end start"]
    });

    // Quanto mais desce a página, mais o foguete sobe (valor negativo de Y)
    // Ajuste os valores -100 e 100 conforme a intensidade desejada do efeito
    const y = useTransform(scrollYProgress, [0, 1], [150, -450]);

    return (
        <section
            ref={sectionRef}
            style={{
                minHeight: '100vh',
                backgroundColor: '#000',
                display: 'flex',
                alignItems: 'center',
                position: 'relative'
            }}
        >
            <div className="mx-auto px-4 flex flex-col md:flex-row items-center justify-between gap-16 relative w-full h-full" style={{
                maxWidth: '1450px',
            }}>
                {/* Conteúdo da Esquerda */}
                <motion.div
                    className="flex-1 w-full md:w-auto relative z-10"
                    initial={{ opacity: 0, x: -50 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.8, ease: "easeOut" }}
                    viewport={{ once: true, margin: "-100px" }}
                >
                    {/* Badge */}
                    <div style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.5rem',
                        marginBottom: '2rem',
                        color: '#888'
                    }}>
                        <Bot size={20} />
                        <span style={{ fontSize: '0.875rem', fontWeight: 500 }}>Bots | SyncApps</span>
                    </div>

                    {/* Título */}
                    <h2 style={{
                        fontSize: 'clamp(2.5rem, 5vw, 4rem)',
                        fontWeight: 700,
                        lineHeight: 1.1,
                        marginBottom: '1.5rem',
                        color: '#fff'
                    }}>
                        Dê Vida ao seu{' '}
                        <span style={{ color: '#6366f1' }}>Discord</span> bot.
                    </h2>

                    {/* Descrição */}
                    <p style={{
                        fontSize: '1rem',
                        color: '#888',
                        lineHeight: 1.7,
                        marginBottom: '2.5rem',
                        maxWidth: '500px'
                    }}>
                        Transforme a hospedagem dos seus bots com a nossa plataforma líder. Garantimos desempenho e confiabilidade superiores, proporcionando uma experiência de hospedagem de alta qualidade e sem complicações para todas as suas necessidades.
                    </p>

                    {/* Botão */}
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

                {/* Imagem do Foguete - Direita */}
                <div
                    className="hero-secondary-rocket-container w-full md:w-auto mt-12 md:mt-0 flex justify-center md:justify-end"
                    style={{ flex: '0 0 auto', position: 'relative', zIndex: 9999, pointerEvents: 'none' }}
                >
                    <style>{`
                        .rocket-image {
                            height: 50vh;
                            max-height: 500px;
                            width: auto;
                        }
                        @media (min-width: 768px) {
                            /* Em tablets/telas médias, limita largura para dividir espaço com texto */
                            .rocket-image {
                                width: 100%;
                                max-width: 45vw; /* Ocupa no máximo 45% da largura da tela */
                                height: auto;    /* Altura ajusta proporcionalmente */
                                max-height: 80vh;
                            }
                        }
                        @media (min-width: 1024px) {
                            /* Em desktop, volta a focar na altura */
                            .rocket-image {
                                width: auto;
                                max-width: 600px;
                                height: 85vh;
                                max-height: 800px;
                            }
                        }
                    `}</style>
                    <motion.img
                        src="https://i.imgur.com/y3jRxZU.png"
                        alt="Rocket"
                        className="rocket-image"
                        style={{
                            filter: 'grayscale(100%) brightness(1.1)',
                            objectFit: 'contain',
                            y: y // Aplica o valor transformado do scroll ao Y da imagem
                        }}
                        initial={{ opacity: 0, x: 50 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.8, ease: "easeOut", delay: 0.2 }}
                        viewport={{ once: true, margin: "-100px" }}
                    />
                </div>
            </div>
        </section>
    );
};

export default HeroSecondary;
