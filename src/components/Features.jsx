import React from 'react';
import { ShoppingCart, Ticket, Shield } from 'lucide-react';

const Features = () => {
    const sectionStyles = {
        padding: '100px 0',
        backgroundColor: '#000'
    };

    const gridStyles = {
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
        gap: '2rem',
        marginTop: '4rem'
    };

    const cardStyles = {
        background: 'linear-gradient(180deg, rgba(255,255,255,0.03) 0%, rgba(255,255,255,0) 100%)',
        border: '1px solid rgba(255,255,255,0.1)',
        borderRadius: '8px',
        padding: '2rem',
        transition: 'transform 0.2s',
        cursor: 'default'
    };

    const iconBoxStyles = {
        width: '48px',
        height: '48px',
        borderRadius: '8px',
        backgroundColor: '#fff',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: '#000',
        marginBottom: '1.5rem'
    };

    const h3Styles = {
        fontSize: '1.5rem',
        fontWeight: 600,
        marginBottom: '1rem',
        color: '#fff'
    };

    const pStyles = {
        color: '#888',
        fontSize: '1rem',
        lineHeight: 1.6
    };

    const features = [
        {
            icon: <ShoppingCart size={24} />,
            title: 'Sistema de Vendas',
            description: 'Automatize suas vendas com entregas instantâneas. Suporte para diversos gateways de pagamento.'
        },
        {
            icon: <Ticket size={24} />,
            title: 'Tickets Inteligentes',
            description: 'Organize o suporte da sua comunidade com transcrições, painéis customizáveis e logs detalhados.'
        },
        {
            icon: <Shield size={24} />,
            title: 'Moderação Avançada',
            description: 'Mantenha seu servidor seguro com nossos sistemas de proteção contra raids e spam.'
        }
    ];

    return (
        <section id="services" style={sectionStyles}>
            <div className="container mx-auto px-4">
                <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
                    <h2 style={{ fontSize: '2.5rem', fontWeight: 700, marginBottom: '1rem' }}>
                        Tudo que você precisa
                    </h2>
                    <p style={{ color: '#888', maxWidth: '600px', margin: '0 auto' }}>
                        Ferramentas profissionais para levar sua comunidade para o próximo nível.
                    </p>
                </div>

                <div style={gridStyles}>
                    {features.map((feature, index) => (
                        <div key={index} style={cardStyles} className="feature-card">
                            <div style={iconBoxStyles}>
                                {feature.icon}
                            </div>
                            <h3 style={h3Styles}>{feature.title}</h3>
                            <p style={pStyles}>{feature.description}</p>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
};

export default Features;
