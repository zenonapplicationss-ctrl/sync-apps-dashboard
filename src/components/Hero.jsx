import React from 'react';
import { Button } from '@heroui/react';

const Hero = () => {
    return (
        <section style={{
            minHeight: '100vh',
            backgroundColor: '#000',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            paddingTop: '120px',
            paddingBottom: '80px',
            position: 'relative',
            overflow: 'hidden'
        }}>
            <style>{`
                @keyframes fadeInUp {
                    from {
                        opacity: 0;
                        transform: translateY(30px);
                    }
                    to {
                        opacity: 1;
                        transform: translateY(0);
                    }
                }
            `}</style>

            <div className="mx-auto w-[95%] max-w-[1400px]" style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                textAlign: 'center',
                position: 'relative',
                zIndex: 10,
                
            }}>
                {/* Badge
                <div style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    padding: '0.5rem 1rem',
                    backgroundColor: 'rgba(255, 255, 255, 0.05)',
                    border: '1px solid rgba(255, 255, 255, 0.1)',
                    borderRadius: '9999px',
                    marginBottom: '2rem',
                    color: '#fff',
                    opacity: 0,
                    animation: 'fadeInUp 0.8s ease-out forwards',
                    animationDelay: '0.1s'
                }}>
                    <span style={{ fontSize: '0.875rem', fontWeight: 500 }}>✨ A melhor plataforma de bots do Brasil</span>
                </div> */}

                {/* Título Principal */}
                <h1 style={{
                    fontSize: 'clamp(2.5rem, 6vw, 4.5rem)',
                    fontWeight: 700,
                    lineHeight: 1.1,
                    marginBottom: '1.5rem',
                    color: '#fff',
                    maxWidth: '900px',
                    opacity: 0,
                    animation: 'fadeInUp 0.8s ease-out forwards',
                    animationDelay: '0.2s'
                }}>
                    Impulsione seu servidor com{' '}
                    <span className="rgb-wave-text">
                        Nossos Bots
                    </span>
                </h1>

                {/* Descrição */}
                <p style={{
                    fontSize: '1.125rem',
                    color: '#888',
                    lineHeight: 1.7,
                    marginBottom: '2.5rem',
                    maxWidth: '650px',
                    opacity: 0,
                    animation: 'fadeInUp 0.8s ease-out forwards',
                    animationDelay: '0.3s'
                }}>
                    Automatize vendas, gerencie tickets e modere seu servidor Discord com nossa plataforma completa. Hospedagem premium, painel intuitivo e suporte 24/7.
                </p>

                {/* Botões */}
                <div style={{
                    display: 'flex',
                    gap: '1rem',
                    flexWrap: 'wrap',
                    justifyContent: 'center',
                    marginBottom: '4rem',
                    opacity: 0,
                    animation: 'fadeInUp 0.8s ease-out forwards',
                    animationDelay: '0.4s'
                }}>
                    <Button
                        as="a"
                        href="/login"
                        variant="solid"
                        className="bg-white text-black font-medium rounded-xl data-[hover=true]:bg-gray-100 data-[hover=true]:-translate-y-1 data-[hover=true]:scale-[1.02] transition-all px-10"
                        size="lg"
                    >
                        Começar
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="ml-2">
                            <path d="M5 12h14M12 5l7 7-7 7" />
                        </svg>
                    </Button>

                    <Button
                        as="a"
                        href="https://discord.gg/syncapps"
                        target="_blank"
                        rel="noopener noreferrer"
                        variant="solid"
                        className="bg-[#5865F2] text-white font-medium rounded-xl data-[hover=true]:bg-[#4752C4] data-[hover=true]:-translate-y-1 data-[hover=true]:scale-[1.02] transition-all border border-[#5865F2]"
                        size="lg"
                    >
                        <svg className="mr-2 h-5 w-5" fill="currentColor" viewBox="0 0 24 24">
                            <path d="M20.317 4.3698a19.7913 19.7913 0 00-4.8851-1.5152.0741.0741 0 00-.0785.0371c-.211.3753-.4447.8648-.6083 1.2495-1.8447-.2762-3.68-.2762-5.4868 0-.1636-.3933-.4058-.8742-.6177-1.2495a.077.077 0 00-.0785-.037 19.7363 19.7363 0 00-4.8852 1.515.0699.0699 0 00-.0321.0277C.5334 9.0458-.319 13.5799.0992 18.0578a.0824.0824 0 00.0312.0561c2.0528 1.5076 4.0413 2.4228 5.9929 3.0294a.0777.0777 0 00.0842-.0276c.4616-.6304.8731-1.2952 1.226-1.9942a.076.076 0 00-.0416-.1057c-.6528-.2476-1.2743-.5495-1.8722-.8923a.077.077 0 01-.0168-.1276c.1258-.0943.2517-.1923.3718-.2914a.0743.0743 0 01.0776-.0105c3.9278 1.7933 8.18 1.7933 12.0614 0a.0739.0739 0 01.0785.0095c.1202.099.246.1981.3728.2924a.077.077 0 01-.0167.1276c-.598.3493-1.2197.6439-1.8622.8923a.077.077 0 00-.0407.1066c.3604.698.772 1.3627 1.2258 1.9932a.076.076 0 00.0842.0286c1.961-.6067 3.9495-1.5219 6.0023-3.0294a.077.077 0 00.0313-.0552c.5004-5.177-.8382-9.6739-3.5485-13.6604a.061.061 0 00-.0312-.0286zM8.02 15.3312c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9555-2.4189 2.157-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.9555 2.4189-2.1569 2.4189zm7.9748 0c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9554-2.4189 2.1569-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.946 2.4189-2.1568 2.4189z" />
                        </svg>
                        Entrar no Discord
                    </Button>
                </div>
            </div>

            {/* Screenshot da Dashboard - Fora do container para ser maior */}
            <div style={{
                width: '95%',
                maxWidth: '1400px',
                borderRadius: '16px',
                overflow: 'hidden',
                border: '1px solid rgba(255,255,255,0.1)',
                position: 'relative',
                marginTop: '0',
                WebkitMaskImage: 'linear-gradient(to bottom, black 0%, black 50%, transparent 100%)',
                maskImage: 'linear-gradient(to bottom, black 0%, black 50%, transparent 100%)',
                opacity: 0,
                animation: 'fadeInUp 0.8s ease-out forwards',
                animationDelay: '0.6s'
            }}>


                {/* Container da imagem com gradiente */}
                <div style={{ position: 'relative' }}>
                    {/* Imagem da Dashboard */}
                    <img
                        src="https://i.imgur.com/PK2B8Py.png"
                        alt="Dashboard Preview"
                        style={{
                            width: '100%',
                            height: 'auto',
                            display: 'block',
                            aspectRatio: '16/9',
                            objectFit: 'cover',
                            backgroundColor: '#0a0a0a'
                        }}
                    />
                    {/* Gradiente de transparência - opaco em cima, transparente embaixo */}
                    <div style={{
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        right: 0,
                        bottom: 0,
                        background: 'linear-gradient(to bottom, transparent 0%, transparent 40%, rgba(0,0,0,0.5) 20%, rgba(0,0,0,1) 100%)',
                        pointerEvents: 'none'
                    }} />
                </div>
            </div>
        </section>
    );
};

export default Hero;
