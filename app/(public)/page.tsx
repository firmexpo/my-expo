import Stage from "@/components/Stage";
import ScrollTop from "@/components/ScrollTop";
import Hero from "@/components/Hero";
import WhoWeAre, { WhoWeAreSize } from "@/components/generated/WhoWeAre";
import DontYouThink, { DontYouThinkSize } from "@/components/generated/DontYouThink";
import WhyBuilding, { WhyBuildingSize } from "@/components/generated/WhyBuilding";
import ForExhibitors, { ForExhibitorsSize } from "@/components/generated/ForExhibitors";
import Footer, { FooterSize } from "@/components/generated/Footer";
import MobileHero from "@/components/responsive/MobileHero";
import { MobileWho, MobileDyt, MobileWhy, MobileExhibitors, MobileFooter } from "@/components/responsive/MobileSections";

const GAP = 100;

export default function Home() {
  return (
    <main>
      <h1 className="sr-only">
        Firm Expo — Your business, on display. A digital exposition platform
        where companies showcase their innovations, goals, and displays.
      </h1>
      <ScrollTop />
      {/* Desktop (>= 1024px): the exact design artboard, scaled to fit */}
      <div className="hidden flex-col lg:flex" style={{ gap: GAP }}>
        <Hero />
        <Stage id="who-we-are" {...WhoWeAreSize}><WhoWeAre /></Stage>
        <Stage {...DontYouThinkSize}><DontYouThink /></Stage>
        <Stage {...WhyBuildingSize}><WhyBuilding /></Stage>
        <Stage {...ForExhibitorsSize}><ForExhibitors /></Stage>
        <div id="contact" className="bg-navy"><Stage {...FooterSize}><Footer /></Stage></div>
      </div>

      {/* Tablet + phone (< 1024px): fluid layout using the same copy, art and colours */}
      <div className="lg:hidden">
        <MobileHero />
        <MobileWho />
        <MobileDyt />
        <MobileWhy />
        <MobileExhibitors />
        <MobileFooter />
      </div>
    </main>
  );
}
