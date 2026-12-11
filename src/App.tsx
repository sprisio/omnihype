import { useState } from 'react';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { KineticManifesto } from './components/KineticManifesto';
import { ServicesStrip } from './components/ServicesStrip';
import { PhilosophySection } from './components/PhilosophySection';
import { FooterSection } from './components/FooterSection';
import { InquiryModal } from './components/InquiryModal';
import { AdminInquiriesModal } from './components/AdminInquiriesModal';
import { useLenis } from './hooks/useLenis';
import type { InquiryRole } from './utils/editorialLogic';

export default function App() {
  const [inquiryOpen, setInquiryOpen] = useState(false);
  const [partnerDeskOpen, setPartnerDeskOpen] = useState(false);
  const [inquiryRole, setInquiryRole] = useState<InquiryRole>('creator');
  useLenis({ locked: inquiryOpen || partnerDeskOpen });

  const handleOpenInquiry = (role: InquiryRole) => {
    setInquiryRole(role);
    setInquiryOpen(true);
  };

  return (
    <div className="min-h-screen bg-[#000000] text-[#0D1117]">
      <Navbar />
      <main>
        <HeroSection onSelectRole={handleOpenInquiry} />
        <KineticManifesto />
        <ServicesStrip />
        <PhilosophySection />
      </main>
      <FooterSection
        onOpenInquiry={handleOpenInquiry}
        onOpenPartnerDesk={() => setPartnerDeskOpen(true)}
      />
      <InquiryModal
        isOpen={inquiryOpen}
        initialRole={inquiryRole}
        onClose={() => setInquiryOpen(false)}
      />
      <AdminInquiriesModal
        isOpen={partnerDeskOpen}
        onClose={() => setPartnerDeskOpen(false)}
      />
    </div>
  );
}
