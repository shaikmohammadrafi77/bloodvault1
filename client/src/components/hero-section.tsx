import { Link } from "wouter";
import { HandHeart, PlusCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useQuery } from "@tanstack/react-query";

export default function HeroSection() {
  const { data: stats } = useQuery<{
    donors: string;
    livesSaved: string;
    hospitals: string;
    responseTime: string;
  }>({
    queryKey: ['/api/stats'],
    retry: false,
  });

  return (
    <section className="gradient-hero py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <h1 className="text-4xl md:text-6xl font-bold text-primary-foreground mb-6">
          Every Second Counts
        </h1>
        <p className="text-xl md:text-2xl text-primary-foreground/90 mb-8 max-w-3xl mx-auto">
          Connect donors with patients instantly. Save lives through our intelligent matching system.
        </p>
        
        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-12">
          <Link href="/donor-registration">
            <Button 
              size="lg" 
              className="bg-card text-foreground hover:shadow-lg transition-all duration-300 text-lg px-8 py-4"
              data-testid="button-become-donor"
            >
              <HandHeart className="mr-3 text-primary" size={20} />
              Become a Donor
            </Button>
          </Link>
          <Link href="/emergency">
            <Button 
              size="lg" 
              variant="destructive" 
              className="hover:shadow-lg transition-all duration-300 text-lg px-8 py-4"
              data-testid="button-request-help"
            >
              <PlusCircle className="mr-3" size={20} />
              Request Help
            </Button>
          </Link>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 max-w-4xl mx-auto">
          <div className="text-center">
            <div className="text-3xl font-bold text-primary-foreground" data-testid="text-donors">
              {stats?.donors ?? '12,847'}
            </div>
            <div className="text-primary-foreground/80">Active Donors</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-primary-foreground" data-testid="text-lives-saved">
              {stats?.livesSaved ?? '2,156'}
            </div>
            <div className="text-primary-foreground/80">Lives Saved</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-primary-foreground" data-testid="text-hospitals">
              {stats?.hospitals ?? '298'}
            </div>
            <div className="text-primary-foreground/80">Partner Hospitals</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-primary-foreground" data-testid="text-response-time">
              {stats?.responseTime ?? '< 15min'}
            </div>
            <div className="text-primary-foreground/80">Avg Response</div>
          </div>
        </div>
      </div>
    </section>
  );
}
