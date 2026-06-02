"use client";

import { useState, useCallback } from "react";
import Preloader from "@/components/sections/Preloader";
import Hero from "@/components/sections/Hero";
import Countdown from "@/components/sections/Countdown";
import Teaser from "@/components/sections/Teaser";
import EventsUniverse from "@/components/sections/EventsUniverse";
import LogoAssembly from "@/components/sections/LogoAssembly";
import AboutISJF from "@/components/sections/AboutISJF";
import AboutSMRJ from "@/components/sections/AboutSMRJ";
import Brochure from "@/components/sections/Brochure";
import Contact from "@/components/sections/Contact";
import Footer from "@/components/sections/Footer";
import SiteNav from "@/components/layout/SiteNav";

export default function HomePage() {
  const [loaded, setLoaded] = useState(false);

  const handlePreloaderComplete = useCallback(() => {
    setLoaded(true);
  }, []);

  return (
    <>
      {!loaded && <Preloader onComplete={handlePreloaderComplete} />}
      <SiteNav variant="home" />
      <main className={loaded ? "opacity-100" : "opacity-0"}>
        <Hero />
        <Countdown />
        <Teaser />
        <EventsUniverse />
        <LogoAssembly />
        <AboutISJF />
        <AboutSMRJ />
        <Brochure />
        <Contact />
        <Footer />
      </main>
    </>
  );
}
