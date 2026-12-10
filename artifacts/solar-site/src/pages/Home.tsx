import { lazy, Suspense } from "react";
import Hero from "@/components/Hero";
import Navbar from "@/components/Navbar";
import Numbers from "@/components/Numbers";
import WhatsAppButton from "@/components/WhatsAppButton";

// Tudo abaixo da dobra vem em um pedaço separado, carregado sob demanda.
const HomeRest = lazy(() => import("./HomeRest"));

export default function Home() {
  return (
    <div className="min-h-screen font-sans">
      <Navbar />
      <main>
        <Hero />
        <Numbers />
        <Suspense fallback={<div className="tone tone-piscina sec min-h-[60vh]" aria-hidden="true" />}>
          <HomeRest />
        </Suspense>
      </main>
      <WhatsAppButton />
    </div>
  );
}
