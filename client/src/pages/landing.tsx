import Header from "@/components/header";
import HeroSection from "@/components/hero-section";
import ActiveRequests from "@/components/active-requests";
import MatchingDisplay from "@/components/matching-display";
import Footer from "@/components/footer";

export default function Landing() {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      <HeroSection />
      <ActiveRequests />
      <MatchingDisplay />
      <Footer />
    </div>
  );
}
