import { LandingHero } from "@/components/marketing/LandingHero";
import { LandingFeatures } from "@/components/marketing/LandingFeatures";
import { LandingFooter } from "@/components/marketing/LandingFooter";

export default function Landing() {
  return (
    <div className="min-h-screen bg-bg text-ink">
      <LandingHero />
      <LandingFeatures />
      <LandingFooter />
    </div>
  );
}