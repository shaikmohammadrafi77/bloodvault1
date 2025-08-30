import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import Header from "@/components/header";
import Footer from "@/components/footer";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import type { RequestWithHospital, MatchWithDetails } from "@shared/schema";
import { Plus, Eye, Edit, Radio, Search, ClipboardList, BarChart } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

export default function HospitalDashboard() {
  const { toast } = useToast();
  const { user, isAuthenticated, isLoading } = useAuth();

  // Redirect if not authenticated or not a hospital
  useEffect(() => {
    if (!isLoading && (!isAuthenticated || user?.userType !== 'hospital')) {
      toast({
        title: "Unauthorized",
        description: "You must be logged in as a hospital to access this page.",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
      return;
    }
  }, [isAuthenticated, isLoading, user, toast]);

  const { data: requests, isLoading: requestsLoading } = useQuery<RequestWithHospital[]>({
    queryKey: ['/api/hospitals', user?.hospital?.id, 'requests'],
    enabled: !!user?.hospital?.id,
    retry: false,
  });

  if (isLoading || !isAuthenticated || user?.userType !== 'hospital') {
    return null;
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <div className="py-16 bg-background">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h1 className="text-3xl font-bold text-foreground mb-4">Hospital Dashboard</h1>
            <p className="text-muted-foreground text-lg">Streamlined management for healthcare providers</p>
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
            {/* Request Management */}
            <div className="xl:col-span-2">
              <Card className="shadow-lg">
                <CardHeader>
                  <div className="flex justify-between items-center">
                    <CardTitle className="text-xl">Manage Requests</CardTitle>
                    <Button data-testid="button-new-request">
                      <Plus className="mr-2" size={16} />
                      New Request
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  {requestsLoading ? (
                    <div className="space-y-4">
                      {[...Array(3)].map((_, i) => (
                        <div key={i} className="border border-border rounded-lg p-4">
                          <div className="flex justify-between items-start mb-3">
                            <div className="flex items-center space-x-3">
                              <Skeleton className="w-12 h-12 rounded-full" />
                              <div>
                                <Skeleton className="h-4 w-24 mb-1" />
                                <Skeleton className="h-3 w-32" />
                              </div>
                            </div>
                            <Skeleton className="h-6 w-16" />
                          </div>
                          <Skeleton className="h-4 w-full mb-3" />
                          <div className="flex justify-between items-center">
                            <Skeleton className="h-4 w-32" />
                            <div className="flex space-x-2">
                              <Skeleton className="h-8 w-20" />
                              <Skeleton className="h-8 w-16" />
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : requests && requests.length > 0 ? (
                    <div className="space-y-4">
                      {requests.map((request) => (
                        <div 
                          key={request.id} 
                          className="border border-border rounded-lg p-4 hover:bg-muted/50 transition-colors"
                        >
                          <div className="flex justify-between items-start mb-3">
                            <div className="flex items-center space-x-3">
                              <div className={`w-12 h-12 rounded-full flex items-center justify-center font-bold ${
                                request.urgencyLevel === 'critical' 
                                  ? 'bg-destructive text-destructive-foreground'
                                  : request.urgencyLevel === 'urgent'
                                  ? 'bg-orange-500 text-white'
                                  : 'bg-primary text-primary-foreground'
                              }`}>
                                {request.bloodType}
                              </div>
                              <div>
                                <h4 className="font-medium text-foreground" data-testid={`text-patient-${request.id}`}>
                                  {request.patientName}
                                </h4>
                                <p className="text-sm text-muted-foreground" data-testid={`text-case-${request.id}`}>
                                  Case #{request.id.slice(-8)}
                                </p>
                              </div>
                            </div>
                            <div className="text-right">
                              <Badge variant={
                                request.urgencyLevel === 'critical' ? 'destructive' :
                                request.urgencyLevel === 'urgent' ? 'default' : 'secondary'
                              }>
                                {request.urgencyLevel.charAt(0).toUpperCase() + request.urgencyLevel.slice(1)}
                              </Badge>
                              <p className="text-xs text-muted-foreground mt-1" data-testid={`text-time-${request.id}`}>
                                {formatDistanceToNow(new Date(request.createdAt || Date.now()), { addSuffix: true })}
                              </p>
                            </div>
                          </div>
                          
                          <p className="text-sm text-foreground mb-3" data-testid={`text-description-${request.id}`}>
                            {request.description || `${request.requestType} donation needed`}
                          </p>
                          
                          <div className="flex justify-between items-center">
                            <div className="text-sm">
                              <span className="text-success font-medium">Status: {request.status}</span>
                              <span className="text-muted-foreground mx-2">•</span>
                              <span className="text-muted-foreground">{request.unitsNeeded} units needed</span>
                            </div>
                            <div className="flex space-x-2">
                              <Button 
                                size="sm" 
                                variant="outline"
                                data-testid={`button-view-${request.id}`}
                              >
                                <Eye className="mr-1" size={14} />
                                View
                              </Button>
                              <Button 
                                size="sm"
                                data-testid={`button-update-${request.id}`}
                              >
                                <Edit className="mr-1" size={14} />
                                Update
                              </Button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8">
                      <p className="text-muted-foreground">No requests found. Create your first request to get started.</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Quick Stats & Actions */}
            <div className="space-y-6">
              <Card className="shadow-lg">
                <CardHeader>
                  <CardTitle className="text-lg">Today's Overview</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex justify-between items-center">
                      <span className="text-muted-foreground">Active Requests</span>
                      <span className="font-semibold text-foreground" data-testid="text-active-requests">
                        {requests?.filter(r => r.status === 'active').length || 0}
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-muted-foreground">Fulfilled Today</span>
                      <span className="font-semibold text-success" data-testid="text-fulfilled-today">
                        {requests?.filter(r => r.status === 'fulfilled').length || 0}
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-muted-foreground">Critical Cases</span>
                      <span className="font-semibold text-destructive" data-testid="text-critical-cases">
                        {requests?.filter(r => r.urgencyLevel === 'critical' && r.status === 'active').length || 0}
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-muted-foreground">Avg Response Time</span>
                      <span className="font-semibold text-primary" data-testid="text-avg-response">
                        12 min
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="shadow-lg">
                <CardHeader>
                  <CardTitle className="text-lg">Quick Actions</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <Button 
                      variant="destructive" 
                      className="w-full justify-start"
                      data-testid="button-emergency-broadcast"
                    >
                      <Radio className="mr-3" size={16} />
                      Emergency Broadcast
                    </Button>
                    <Button 
                      className="w-full justify-start"
                      data-testid="button-search-donors"
                    >
                      <Search className="mr-3" size={16} />
                      Search Donors
                    </Button>
                    <Button 
                      variant="outline" 
                      className="w-full justify-start"
                      data-testid="button-check-inventory"
                    >
                      <ClipboardList className="mr-3" size={16} />
                      Check Inventory
                    </Button>
                    <Button 
                      variant="secondary" 
                      className="w-full justify-start"
                      data-testid="button-generate-reports"
                    >
                      <BarChart className="mr-3" size={16} />
                      Generate Reports
                    </Button>
                  </div>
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
