import React from 'react';
import Navbar from '../components/Navbar';
import Hero from '../components/Hero';
import HeroSecondary from '../components/HeroSecondary';
import Footer from '../components/Footer';
import FeaturesNotifications from '../components/FeaturesNotifications';

const LandingPage = () => {
    return (
        <>
            <Navbar />
            <Hero />
            <HeroSecondary />
            <FeaturesNotifications />
            <Footer />
        </>
    );
};

export default LandingPage;


