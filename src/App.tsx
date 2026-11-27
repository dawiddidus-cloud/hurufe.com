import React from "react";
import { StoreProvider, useStore } from "./context/StoreContext";
import { SmoothScroll } from "./components/SmoothScroll";
import { Header } from "./components/Header";
import { Hero } from "./components/Hero";
import { CollectionGallery } from "./components/CollectionGallery";
import { AtelierStudio } from "./components/AtelierStudio";
import { EditorialStory } from "./components/EditorialStory";
import { ClientVoices } from "./components/ClientVoices";
import { FaqSection } from "./components/FaqSection";
import { ContactConcierge } from "./components/ContactConcierge";
import { Footer } from "./components/Footer";
import { BagDrawer } from "./components/BagDrawer";
import { CheckoutModal } from "./components/CheckoutModal";
import { SearchConciergeModal } from "./components/SearchConciergeModal";
import { LegalModal } from "./components/LegalModal";
import { CookieConsentBanner } from "./components/CookieConsentBanner";

const StoreShell: React.FC = () => {
  const { toastMsg, bagOpen } = useStore();

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF7F2] text-[#1E1A17]">
      <SmoothScroll />
      <Header />

      <main className="flex-1">
        <Hero />
        <CollectionGallery />
        <AtelierStudio />
        <EditorialStory />
        <ClientVoices />
        <FaqSection />
        <ContactConcierge />
      </main>

      <Footer />

      <BagDrawer />
      <CheckoutModal />
      <SearchConciergeModal />
      <LegalModal />
      <CookieConsentBanner />

      {toastMsg && !bagOpen && (
        <div
          role="status"
          className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 bg-[#5B1F26] text-[#FAF7F2] px-6 py-3 text-xs uppercase tracking-[0.18em] font-medium shadow-xl"
        >
          {toastMsg}
        </div>
      )}
    </div>
  );
};

export const App: React.FC = () => {
  return (
    <StoreProvider>
      <StoreShell />
    </StoreProvider>
  );
};

export default App;
