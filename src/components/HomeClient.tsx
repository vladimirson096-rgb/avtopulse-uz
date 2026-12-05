"use client";

import { useState } from "react";
import { AiAssistantWidget } from "@/components/AiAssistantWidget";
import { FeedbackForm } from "@/components/FeedbackForm";
import { Footer } from "@/components/Footer";
import { HeroSection } from "@/components/HeroSection";
import { MotionProvider } from "@/components/MotionProvider";
import { Navbar } from "@/components/Navbar";
import { ServiceCatalog } from "@/components/ServiceCatalog";
import { WorkshopShowcase } from "@/components/WorkshopShowcase";
import type { ServiceItem, SiteContentMap } from "@/types";

interface HomeClientProps {
  initialContent: SiteContentMap;
  initialServices: ServiceItem[];
}

export function HomeClient({ initialContent, initialServices }: HomeClientProps) {
  const [selectedService, setSelectedService] = useState("");

  function handleSelectService(title: string) {
    setSelectedService(title);
    const bookingEl = document.getElementById("booking");
    if (bookingEl) {
      bookingEl.scrollIntoView({ behavior: "smooth" });
    }
  }

  return (
    <MotionProvider>
      <div className="flex min-h-screen flex-col">
        <Navbar brandName={initialContent.brand_name} phone={initialContent.phone} />
        <main className="flex-1">
          <HeroSection
            content={initialContent}
            featuredServices={initialServices.filter((s) => s.isFeatured)}
            onSelectService={handleSelectService}
          />
          <ServiceCatalog services={initialServices} onSelectService={handleSelectService} />
          <WorkshopShowcase content={initialContent} />
          <FeedbackForm
            services={initialServices}
            selectedServiceTitle={selectedService}
            onSelectServiceTitle={setSelectedService}
          />
        </main>
        <Footer content={initialContent} />
        <AiAssistantWidget />
      </div>
    </MotionProvider>
  );
}
