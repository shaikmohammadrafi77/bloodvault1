import { Link, useLocation } from "wouter";
import { Heart, Menu, Bell } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";

export default function Header() {
  const [location] = useLocation();
  const { user, isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <header className="bg-card border-b border-border shadow-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
                <Heart className="text-primary-foreground" size={20} />
              </div>
              <div>
                <h1 className="text-xl font-bold text-foreground">LifeConnect</h1>
                <p className="text-xs text-muted-foreground">Saving Lives Together</p>
              </div>
            </div>
          </div>
        </div>
      </header>
    );
  }

  return (
    <header className="bg-card border-b border-border shadow-sm sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <Link href="/" className="flex items-center space-x-3" data-testid="link-home">
            <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
              <Heart className="text-primary-foreground" size={20} />
            </div>
            <div>
              <h1 className="text-xl font-bold text-foreground">LifeConnect</h1>
              <p className="text-xs text-muted-foreground">Saving Lives Together</p>
            </div>
          </Link>
          
          <nav className="hidden md:flex items-center space-x-8">
            <Link 
              href="/" 
              className={`transition-colors ${location === '/' ? 'text-foreground' : 'text-muted-foreground hover:text-foreground'}`}
              data-testid="link-find-donors"
            >
              Find Donors
            </Link>
            <Link 
              href="/emergency" 
              className={`transition-colors ${location === '/emergency' ? 'text-foreground' : 'text-muted-foreground hover:text-foreground'}`}
              data-testid="link-request-help"
            >
              Request Help
            </Link>
            {isAuthenticated && user?.userType === 'hospital' && (
              <Link 
                href="/hospital-dashboard" 
                className={`transition-colors ${location === '/hospital-dashboard' ? 'text-foreground' : 'text-muted-foreground hover:text-foreground'}`}
                data-testid="link-hospitals"
              >
                Dashboard
              </Link>
            )}
            {isAuthenticated && user?.userType === 'donor' && (
              <Link 
                href="/donor-profile" 
                className={`transition-colors ${location === '/donor-profile' ? 'text-foreground' : 'text-muted-foreground hover:text-foreground'}`}
                data-testid="link-profile"
              >
                Profile
              </Link>
            )}
          </nav>

          <div className="flex items-center space-x-4">
            <Link href="/emergency">
              <Button 
                variant="destructive" 
                className="emergency-pulse font-medium"
                data-testid="button-emergency"
              >
                <Bell className="mr-2" size={16} />
                Emergency
              </Button>
            </Link>
            
            {isAuthenticated ? (
              <div className="flex items-center space-x-4">
                {user?.profileImageUrl && (
                  <img 
                    src={user.profileImageUrl} 
                    alt="Profile" 
                    className="w-8 h-8 rounded-full object-cover"
                    data-testid="img-avatar"
                  />
                )}
                <Button 
                  variant="outline" 
                  onClick={() => window.location.href = '/api/logout'}
                  data-testid="button-logout"
                >
                  Sign Out
                </Button>
              </div>
            ) : (
              <Button 
                onClick={() => window.location.href = '/api/login'}
                data-testid="button-login"
              >
                Sign In
              </Button>
            )}
            
            <Button variant="ghost" size="icon" className="md:hidden" data-testid="button-menu">
              <Menu size={20} />
            </Button>
          </div>
        </div>
      </div>
    </header>
  );
}
