import { MapPin, Droplet, Clock, Star } from "lucide-react";

export default function MatchingDisplay() {
  return (
    <section className="py-16 bg-background">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-foreground mb-4">Smart Matching System</h2>
          <p className="text-muted-foreground text-lg">AI-powered donor-patient matching with real-time optimization</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div className="bg-card border border-border rounded-xl p-8 shadow-lg">
            <h3 className="text-xl font-semibold text-foreground mb-6">Matching Algorithm</h3>
            
            <div className="space-y-6">
              <div className="flex items-center space-x-4">
                <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                  <MapPin className="text-primary" size={20} />
                </div>
                <div>
                  <h4 className="font-medium text-foreground">Location Proximity</h4>
                  <p className="text-sm text-muted-foreground">Matches donors within optimal travel distance</p>
                </div>
              </div>
              
              <div className="flex items-center space-x-4">
                <div className="w-10 h-10 bg-destructive/10 rounded-full flex items-center justify-center">
                  <Droplet className="text-destructive" size={20} />
                </div>
                <div>
                  <h4 className="font-medium text-foreground">Blood Compatibility</h4>
                  <p className="text-sm text-muted-foreground">Ensures safe transfusion compatibility</p>
                </div>
              </div>
              
              <div className="flex items-center space-x-4">
                <div className="w-10 h-10 bg-success/10 rounded-full flex items-center justify-center">
                  <Clock className="text-success" size={20} />
                </div>
                <div>
                  <h4 className="font-medium text-foreground">Availability Status</h4>
                  <p className="text-sm text-muted-foreground">Real-time donor availability tracking</p>
                </div>
              </div>
              
              <div className="flex items-center space-x-4">
                <div className="w-10 h-10 bg-orange-500/10 rounded-full flex items-center justify-center">
                  <Star className="text-orange-500" size={20} />
                </div>
                <div>
                  <h4 className="font-medium text-foreground">Priority Scoring</h4>
                  <p className="text-sm text-muted-foreground">Emergency cases get highest priority</p>
                </div>
              </div>
            </div>
          </div>
          
          <div>
            <div className="bg-gradient-to-br from-primary/10 to-secondary/10 rounded-xl p-8 mb-6">
              <div className="text-center">
                <div className="w-20 h-20 bg-primary rounded-full flex items-center justify-center mx-auto mb-4">
                  <div className="text-2xl font-bold text-primary-foreground">AI</div>
                </div>
                <h4 className="text-lg font-semibold text-foreground mb-2">Intelligent Matching</h4>
                <p className="text-muted-foreground">
                  Our advanced algorithm considers multiple factors to find the best donor-patient matches in real-time.
                </p>
              </div>
            </div>
            
            <div className="bg-muted/50 rounded-lg p-6">
              <h4 className="font-semibold text-foreground mb-4">Success Metrics</h4>
              <div className="grid grid-cols-2 gap-4">
                <div className="text-center">
                  <div className="text-2xl font-bold text-success" data-testid="text-match-accuracy">94.7%</div>
                  <div className="text-sm text-muted-foreground">Match Accuracy</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-primary" data-testid="text-avg-match-time">3.2min</div>
                  <div className="text-sm text-muted-foreground">Avg Match Time</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
