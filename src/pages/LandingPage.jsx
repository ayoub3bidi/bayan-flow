/**
 * Copyright (c) 2025 Bayan Flow
 * Licensed under Elastic License 2.0 OR Commercial
 * See LICENSE for details.
 */

import Hero from '../components/landing/Hero';
import AlgorithmTypes from '../components/landing/AlgorithmTypes';
import Features from '../components/landing/Features';
import ProPreview from '../components/landing/ProPreview';
import ClaritySection from '../components/landing/ClaritySection';
import FAQ from '../components/landing/FAQ';
import FinalCTA from '../components/landing/FinalCTA';
import TechPattern from '../components/landing/TechPattern';
import SocialProofStrip from '../components/landing/SocialProofStrip';
import Footer from '../components/Footer';
import Header from '../components/Header';
import { SHOW_LANDING_SOCIAL_PROOF } from '../components/landing/landingSocialProof';

function LandingPage() {
  return (
    <div className="min-h-screen relative overflow-x-clip">
      {/* Animated Tech Pattern */}
      <div className="relative">
        <TechPattern />
      </div>

      <Header />

      {/* Landing Sections */}
      <main className="relative z-10">
        <Hero />
        {SHOW_LANDING_SOCIAL_PROOF ? <SocialProofStrip /> : null}
        <AlgorithmTypes />
        <Features />
        <ProPreview />
        <ClaritySection />
        <FAQ />
        <FinalCTA />
      </main>
      <Footer />
    </div>
  );
}

export default LandingPage;
