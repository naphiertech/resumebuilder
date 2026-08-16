import React, { useState, useEffect, useCallback } from 'react';
import './landing.css';
import { PageLoader } from './components/PageLoader';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { FeatureGrid } from './components/FeatureGrid';
import { DeviceShowcase } from './components/DeviceShowcase';
import { HowItWorks } from './components/HowItWorks';
import { CustomSectionsSpotlight } from './components/CustomSectionsSpotlight';
import { TemplatesShowcase } from './components/TemplatesShowcase';
import { Benefits } from './components/Benefits';
import { Pricing } from './components/Pricing';
import { FAQ } from './components/FAQ';
import { FinalCTA } from './components/FinalCTA';
import { Footer } from './components/Footer';
import { useResumeStore } from '../features/resume/store/resumeStore';

interface LandingPageProps {
  onOpenEditor: () => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({ onOpenEditor }) => {
  const [isLoaded, setIsLoaded] = useState(false);
  const setImportModalOpen = useResumeStore((state) => state.setImportModalOpen);

  const handleLoaderComplete = useCallback(() => {
    setIsLoaded(true);
  }, []);

  const handleOpenImporter = () => {
    setImportModalOpen(true);
  };

  useEffect(() => {
    // Update page title for marketing landing page
    document.title = 'Resume Editor — Visual A4 Resume Builder with Live Preview';
  }, []);

  return (
    <>
      {/* Polished Workspace Startup Loader (Mounts once, never repeats) */}
      <PageLoader onComplete={handleLoaderComplete} />

      {/* Main Landing Page with smooth fade/slide entrance, completely hidden during initial load */}
      <div
        className={`min-h-screen bg-background text-ink selection:bg-orange-500 selection:text-white flex flex-col transition-all duration-500 ease-out ${
          isLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2 pointer-events-none'
        }`}
      >
        {/* Sticky Compact Navbar */}
        <Navbar onOpenEditor={onOpenEditor} onImportResume={handleOpenImporter} />

        {/* Main Content Sections */}
        <main className="flex-1">
          {/* 1. Hero Section with Real Browser Workspace Showcase */}
          <Hero onOpenEditor={onOpenEditor} onImportResume={handleOpenImporter} />

          {/* 2. Feature Grid with Interactive UI previews */}
          <FeatureGrid />

          {/* 3. Device Showcase: Desktop Laptop + Overlapping Mobile Preview */}
          <DeviceShowcase />

          {/* 4. Simple 3-step How It Works */}
          <HowItWorks />

          {/* 5. Differentiating Feature: Universal Custom Sections Spotlight */}
          <CustomSectionsSpotlight onOpenEditor={onOpenEditor} />

          {/* 6. Proven Templates Gallery */}
          <TemplatesShowcase onOpenEditor={onOpenEditor} />

          {/* 7. Audience / Use Cases */}
          <Benefits />

          {/* 8. Transparent Free Pricing */}
          <Pricing onOpenEditor={onOpenEditor} />

          {/* 9. Expandable FAQ Accordion */}
          <FAQ />

          {/* 10. Strong Final Call-to-Action */}
          <FinalCTA onOpenEditor={onOpenEditor} />
        </main>

        {/* Minimal Footer with Developer Links */}
        <Footer />
      </div>
    </>
  );
};

export default LandingPage;
