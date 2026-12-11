import { useEffect } from "react";
import About from "@/components/About";
import Band from "@/components/Band";
import Benefits from "@/components/Benefits";
import Contact from "@/components/Contact";
import FAQ from "@/components/FAQ";
import Footer from "@/components/Footer";
import Gallery from "@/components/Gallery";
import Heat from "@/components/Heat";
import HowItWorks from "@/components/HowItWorks";
import Offer from "@/components/Offer";
import Services from "@/components/Services";
import Testimonials from "@/components/Testimonials";

export default function HomeRest() {
  // Link direto para uma seção (ex.: /#faq): rola até ela quando o pedaço carrega.
  useEffect(() => {
    const hash = window.location.hash;
    if (hash.length < 2) return;

    try {
      document.querySelector(hash)?.scrollIntoView();
    } catch {
      // hash que não é um seletor válido: ignora
    }
  }, []);

  return (
    <>
      <Heat />
      <About />
      <Band />
      <Services />
      <Offer />
      <Benefits />
      <HowItWorks />
      <Gallery />
      <Testimonials />
      <FAQ />
      <Contact />
      <Footer />
    </>
  );
}
