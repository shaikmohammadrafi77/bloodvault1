import { useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { apiRequest } from "@/lib/queryClient";
import Header from "@/components/header";
import Footer from "@/components/footer";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import type { MatchWithDetails, DonorWithUser } from "@shared/schema";
import { 
  Heart, 
  MapPin, 
  Phone, 
  Calendar, 
  Clock, 
  CheckCircle, 
  XCircle, 
  AlertCircle,
  Shield,
  ShieldQuestion,
  Eye,
  EyeOff,
  Edit,
  Activity
} from "lucide-react";
import { formatDistanceToNow, format } from "date-fns";

export default function DonorProfile() {
  const { toast } = useToast();
  const { user, isAuthenticated, isLoading } = useAuth();
  const queryClient = useQueryClient();

  // Redirect if not authenticated or not a donor
  useEffect(() => {
    if (!isLoading && (!isAuthenticated || user?.userType !== 'donor')) {
      toast({
        title: "Unauthorized",
        description: "You must be logged in as a donor to access this page.",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
      return;
    }
  }, [isAuthenticated, isLoading, user, toast]);

  const { data: matches, isLoading: matchesLoading } = useQuery<MatchWithDetails[]>({
    queryKey: ['/api/matches/donor', user?.donor?.id],
    enabled: !!user?.donor?.id,
    retry: false,
  });

  const updateStatusMutation = useMutation({
    mutationFn: async (data: { status: string }) => {
      const response = await apiRequest("PATCH", `/api/donors/${user?.donor?.id}/status`, data);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Status Updated",
        description: "Your availability status has been updated successfully.",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/auth/user'] });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      
      toast({
        title: "Error",
        description: "Failed to update status. Please try again.",
        variant: "destructive",
      });
    },
  });

  const updateMatchStatusMutation = useMutation({
    mutationFn: async (data: { matchId: string; status: string }) => {
      const response = await apiRequest("PATCH", `/api/matches/${data.matchId}/status`, { status: data.status });
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Match Updated",
        description: "Match status has been updated successfully.",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/matches/donor', user?.donor?.id] });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      
      toast({
        title: "Error",
        description: "Failed to update match. Please try again.",
        variant: "destructive",
      });
    },
  });

  if (isLoading || !isAuthenticated || user?.userType !== 'donor') {
    return null;
  }

  const donor = user.donor;
  const isAvailable = donor?.status === 'available';

  const handleStatusToggle = (checked: boolean) => {
    const newStatus = checked ? 'available' : 'unavailable';
    updateStatusMutation.mutate({ status: newStatus });
  };

  const handleMatchAction = (matchId: string, status: string) => {
    updateMatchStatusMutation.mutate({ matchId, status });
  };

  const getMatchStatusColor = (status: string) => {
    switch (status) {
      case 'accepted':
        return 'bg-success text-success-foreground';
      case 'completed':
        return 'bg-primary text-primary-foreground';
      case 'declined':
        return 'bg-muted text-muted-foreground';
      default:
        return 'bg-orange-500 text-white';
    }
  };

  const getUrgencyColor = (urgency: string) => {
    switch (urgency) {
      case 'critical':
        return 'text-destructive';
      case 'urgent':
        return 'text-orange-500';
      default:
        return 'text-primary';
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <div className="py-16 bg-background">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h1 className="text-3xl font-bold text-foreground mb-4">Donor Profile</h1>
            <p className="text-muted-foreground text-lg">Track your impact and manage your donation preferences</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Profile Information */}
            <div className="lg:col-span-1 space-y-6">
              <Card className="shadow-lg">
                <CardHeader>
                  <CardTitle className="text-xl flex items-center">
                    <Heart className="mr-2 text-primary" size={20} />
                    Profile Information
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center space-x-4">
                    {user.profileImageUrl && (
                      <img 
                        src={user.profileImageUrl} 
                        alt="Profile" 
                        className="w-16 h-16 rounded-full object-cover"
                        data-testid="img-profile-avatar"
                      />
                    )}
                    <div>
                      <h3 className="font-semibold text-foreground" data-testid="text-donor-name">
                        {user.firstName} {user.lastName}
                      </h3>
                      <p className="text-muted-foreground text-sm" data-testid="text-donor-email">
                        {user.email}
                      </p>
                    </div>
                  </div>

                  <Separator />

                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">Blood Type</span>
                      <Badge variant="outline" className="font-mono" data-testid="text-blood-type">
                        {donor?.bloodType}
                      </Badge>
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">Location</span>
                      <span className="text-sm text-foreground flex items-center" data-testid="text-location">
                        <MapPin className="mr-1" size={14} />
                        {donor?.location}
                      </span>
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">Phone</span>
                      <span className="text-sm text-foreground flex items-center" data-testid="text-phone">
                        <Phone className="mr-1" size={14} />
                        {donor?.phone}
                      </span>
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">Member Since</span>
                      <span className="text-sm text-foreground flex items-center" data-testid="text-member-since">
                        <Calendar className="mr-1" size={14} />
                        {format(new Date(user.createdAt || Date.now()), 'MMM yyyy')}
                      </span>
                    </div>
                  </div>

                  <Separator />

                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium">Availability Status</span>
                      <div className="flex items-center space-x-2">
                        <Switch 
                          checked={isAvailable}
                          onCheckedChange={handleStatusToggle}
                          disabled={updateStatusMutation.isPending}
                          data-testid="switch-availability"
                        />
                        <span className={`text-sm font-medium ${isAvailable ? 'text-success' : 'text-muted-foreground'}`}>
                          {isAvailable ? 'Available' : 'Unavailable'}
                        </span>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <div className="flex items-center space-x-2">
                        <CheckCircle className={`${donor?.isBloodDonor ? 'text-success' : 'text-muted-foreground'}`} size={16} />
                        <span className="text-sm">Blood Donation</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <CheckCircle className={`${donor?.isOrganDonor ? 'text-success' : 'text-muted-foreground'}`} size={16} />
                        <span className="text-sm">Organ Donation</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <CheckCircle className={`${donor?.emergencyContact ? 'text-success' : 'text-muted-foreground'}`} size={16} />
                        <span className="text-sm">Emergency Contact 24/7</span>
                      </div>
                    </div>
                  </div>

                  <Button variant="outline" className="w-full" data-testid="button-edit-profile">
                    <Edit className="mr-2" size={16} />
                    Edit Profile
                  </Button>
                </CardContent>
              </Card>

              {/* Privacy Settings */}
              <Card className="shadow-lg">
                <CardHeader>
                  <CardTitle className="text-lg flex items-center">
                    <Shield className="mr-2 text-primary" size={18} />
                    Privacy Settings
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-3">
                    <div className="flex items-start space-x-3">
                      <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center flex-shrink-0">
                        <Shield className="text-primary" size={14} />
                      </div>
                      <div>
                        <h4 className="font-medium text-foreground">End-to-End Encryption</h4>
                        <p className="text-sm text-muted-foreground">All communications are encrypted and secure</p>
                      </div>
                    </div>
                    
                    <div className="flex items-start space-x-3">
                      <div className="w-8 h-8 bg-success/10 rounded-full flex items-center justify-center flex-shrink-0">
                        <ShieldQuestion className="text-success" size={14} />
                      </div>
                      <div>
                        <h4 className="font-medium text-foreground">Anonymous Matching</h4>
                        <p className="text-sm text-muted-foreground">Personal details shared only after mutual consent</p>
                      </div>
                    </div>
                    
                    <div className="flex items-start space-x-3">
                      <div className="w-8 h-8 bg-orange-500/10 rounded-full flex items-center justify-center flex-shrink-0">
                        <Clock className="text-orange-500" size={14} />
                      </div>
                      <div>
                        <h4 className="font-medium text-foreground">Time-Limited Access</h4>
                        <p className="text-sm text-muted-foreground">Contact information expires after completion</p>
                      </div>
                    </div>
                  </div>
                  
                  <div className="p-4 bg-muted rounded-lg">
                    <h4 className="font-medium text-foreground mb-2">Current Status</h4>
                    <div className="flex items-center space-x-2">
                      <div className="w-3 h-3 bg-success rounded-full"></div>
                      <span className="text-sm text-foreground">You are visible to hospitals</span>
                    </div>
                    <Button variant="link" className="mt-2 p-0 h-auto text-primary" data-testid="button-privacy-settings">
                      Update Privacy Settings
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Active Connections and Request History */}
            <div className="lg:col-span-2 space-y-6">
              {/* Active Connections */}
              <Card className="shadow-lg">
                <CardHeader>
                  <CardTitle className="text-xl flex items-center">
                    <Activity className="mr-2 text-primary" size={20} />
                    Active Connections
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {matchesLoading ? (
                    <div className="space-y-4">
                      {[...Array(3)].map((_, i) => (
                        <div key={i} className="border border-border rounded-lg p-4">
                          <div className="flex justify-between items-start mb-3">
                            <div>
                              <Skeleton className="h-4 w-32 mb-1" />
                              <Skeleton className="h-3 w-24" />
                            </div>
                            <Skeleton className="h-6 w-16" />
                          </div>
                          <div className="flex space-x-3">
                            <Skeleton className="h-8 w-20" />
                            <Skeleton className="h-8 w-20" />
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : matches && matches.length > 0 ? (
                    <div className="space-y-4">
                      {matches.filter(match => match.status === 'pending' || match.status === 'accepted').map((match) => (
                        <div 
                          key={match.id} 
                          className="border border-border rounded-lg p-4"
                        >
                          <div className="flex justify-between items-start mb-3">
                            <div>
                              <h4 className="font-medium text-foreground" data-testid={`text-hospital-${match.id}`}>
                                {match.request.hospital.name}
                              </h4>
                              <p className="text-sm text-muted-foreground" data-testid={`text-case-type-${match.id}`}>
                                {match.request.bloodType} {match.request.requestType.charAt(0).toUpperCase() + match.request.requestType.slice(1)} Donation
                              </p>
                              <p className="text-sm text-muted-foreground">
                                <MapPin className="inline mr-1" size={12} />
                                {match.request.hospital.location}
                              </p>
                              <p className={`text-sm font-medium ${getUrgencyColor(match.request.urgencyLevel)}`}>
                                <AlertCircle className="inline mr-1" size={12} />
                                {match.request.urgencyLevel.charAt(0).toUpperCase() + match.request.urgencyLevel.slice(1)} Priority
                              </p>
                            </div>
                            <Badge className={getMatchStatusColor(match.status || 'pending')}>
                              {(match.status || 'pending').charAt(0).toUpperCase() + (match.status || 'pending').slice(1)}
                            </Badge>
                          </div>
                          
                          <p className="text-sm text-foreground mb-3" data-testid={`text-description-${match.id}`}>
                            {match.request.description || `${match.request.requestType} donation needed for ${match.request.patientName}.`}
                          </p>
                          
                          <div className="flex space-x-3">
                            {match.status === 'pending' && (
                              <>
                                <Button 
                                  size="sm"
                                  onClick={() => handleMatchAction(match.id, 'accepted')}
                                  disabled={updateMatchStatusMutation.isPending}
                                  data-testid={`button-accept-${match.id}`}
                                >
                                  <CheckCircle className="mr-2" size={14} />
                                  Accept
                                </Button>
                                <Button 
                                  variant="outline" 
                                  size="sm"
                                  onClick={() => handleMatchAction(match.id, 'declined')}
                                  disabled={updateMatchStatusMutation.isPending}
                                  data-testid={`button-decline-${match.id}`}
                                >
                                  <XCircle className="mr-2" size={14} />
                                  Decline
                                </Button>
                              </>
                            )}
                            {match.status === 'accepted' && (
                              <>
                                <Button 
                                  size="sm"
                                  data-testid={`button-contact-${match.id}`}
                                >
                                  <Phone className="mr-2" size={14} />
                                  Contact Hospital
                                </Button>
                                <Button 
                                  variant="outline" 
                                  size="sm"
                                  onClick={() => handleMatchAction(match.id, 'completed')}
                                  disabled={updateMatchStatusMutation.isPending}
                                  data-testid={`button-complete-${match.id}`}
                                >
                                  Mark Complete
                                </Button>
                              </>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8">
                      <p className="text-muted-foreground">No active connections at the moment.</p>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Request History */}
              <Card className="shadow-lg">
                <CardHeader>
                  <div className="flex justify-between items-center">
                    <CardTitle className="text-xl">Donation History</CardTitle>
                    <div className="flex space-x-2">
                      <Button variant="outline" size="sm" data-testid="button-filter-active">
                        Active
                      </Button>
                      <Button variant="outline" size="sm" data-testid="button-filter-completed">
                        Completed
                      </Button>
                      <Button variant="outline" size="sm" data-testid="button-filter-all">
                        All
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  {matches && matches.length > 0 ? (
                    <div className="space-y-6">
                      {matches.map((match) => (
                        <div key={match.id} className="relative">
                          <div className="flex items-start space-x-4">
                            <div className={`w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0 ${
                              match.status === 'completed' ? 'bg-success' :
                              match.status === 'accepted' ? 'bg-primary' :
                              match.status === 'declined' ? 'bg-muted' : 'bg-orange-500'
                            }`}>
                              {match.status === 'completed' ? (
                                <CheckCircle className="text-success-foreground" size={20} />
                              ) : match.status === 'accepted' ? (
                                <Clock className="text-primary-foreground" size={20} />
                              ) : match.status === 'declined' ? (
                                <XCircle className="text-muted-foreground" size={20} />
                              ) : (
                                <AlertCircle className="text-white" size={20} />
                              )}
                            </div>
                            <div className={`flex-1 rounded-r-lg p-4 border-l-4 ${
                              match.status === 'completed' ? 'bg-success/5 border-l-success' :
                              match.status === 'accepted' ? 'bg-primary/5 border-l-primary' :
                              match.status === 'declined' ? 'bg-muted border-l-muted' : 'bg-orange-50 border-l-orange-500'
                            }`}>
                              <div className="flex justify-between items-start mb-2">
                                <h4 className="font-semibold text-foreground" data-testid={`text-history-title-${match.id}`}>
                                  {match.status === 'completed' ? 'Donation Completed' :
                                   match.status === 'accepted' ? 'Donation Scheduled' :
                                   match.status === 'declined' ? 'Match Declined' : 'Match Pending'}
                                </h4>
                                <span className="text-sm text-muted-foreground" data-testid={`text-history-date-${match.id}`}>
                                  {formatDistanceToNow(new Date(match.createdAt || Date.now()), { addSuffix: true })}
                                </span>
                              </div>
                              <p className="text-sm text-muted-foreground mb-3" data-testid={`text-history-details-${match.id}`}>
                                {match.request.bloodType} blood donation for {match.request.patientName} at {match.request.hospital.name}
                              </p>
                              <div className="flex items-center text-sm">
                                <Badge className={getMatchStatusColor(match.status || 'pending')}>
                                  {(match.status || 'pending').charAt(0).toUpperCase() + (match.status || 'pending').slice(1)}
                                </Badge>
                                <span className="ml-4 text-muted-foreground">
                                  Case #{match.request.id.slice(-8)}
                                </span>
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8">
                      <p className="text-muted-foreground">No donation history available.</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
      
      <Footer />
    </div>
  );
}
