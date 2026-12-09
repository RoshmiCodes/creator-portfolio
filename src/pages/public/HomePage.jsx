// src/pages/public/HomePage.jsx
import { useState } from 'react';
import { usePortfolioData } from '../../hooks/usePortfolioData';
import SilkPreloader from '../../components/common/SilkPreloader';
import CustomCursor from '../../components/common/CustomCursor';
import RedirectModal, {
  triggerReelWithPermission,
} from '../../components/common/RedirectModal';
import Navbar from '../../components/public/Navbar';
import HeroSection from '../../components/public/HeroSection';
import ReelsGallery from '../../components/public/ReelsGallery';
import AboutSection from '../../components/public/AboutSection';
import CollaborationsSection from '../../components/public/CollaborationsSection';
import LookbookStrip from '../../components/public/LookbookStrip';
import ServicesSection from '../../components/public/ServicesSection';
import ContactSection from '../../components/public/ContactSection';
import Footer from '../../components/public/Footer';

export default function HomePage() {
  const { profile, reels, collaborations, services } = usePortfolioData();
  const [pendingReel, setPendingReel] = useState(null);
  const [selectedPackage, setSelectedPackage] = useState('');

  const handleSelectReel = (reel) => {
    triggerReelWithPermission(reel, setPendingReel);
  };

  return (
    <>
      <div className="grain-overlay" aria-hidden="true" />
      <SilkPreloader creatorName={profile?.display_name} />
      <CustomCursor />

      <Navbar profile={profile} />

      <main>
        <HeroSection profile={profile} />
        <ReelsGallery reels={reels} onSelectReel={handleSelectReel} />
        <AboutSection profile={profile} />
        <CollaborationsSection collaborations={collaborations} />
        <LookbookStrip profile={profile} />
        <ServicesSection
          services={services}
          onSelectPackage={(pkg) => setSelectedPackage(pkg)}
        />
        <ContactSection
          profile={profile}
          selectedPackage={selectedPackage}
        />
      </main>

      <Footer profile={profile} />

      <RedirectModal
        reel={pendingReel}
        creatorName={profile?.display_name}
        onClose={() => setPendingReel(null)}
      />
    </>
  );
}