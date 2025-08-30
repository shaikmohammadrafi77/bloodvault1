import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { RequestCard } from "./request-card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { RequestWithHospital } from "@shared/schema";
import { Skeleton } from "@/components/ui/skeleton";

export default function ActiveRequests() {
  const [locationFilter, setLocationFilter] = useState<string>('all');
  const [bloodTypeFilter, setBloodTypeFilter] = useState<string>('all');

  const { data: requests, isLoading } = useQuery<RequestWithHospital[]>({
    queryKey: ['/api/requests'],
    retry: false,
  });

  const filteredRequests = requests?.filter(request => {
    const locationMatch = locationFilter === 'all' || 
      request.hospital.location.toLowerCase().includes(locationFilter.toLowerCase());
    const bloodTypeMatch = bloodTypeFilter === 'all' || 
      request.bloodType === bloodTypeFilter;
    
    return locationMatch && bloodTypeMatch;
  }) || [];

  if (isLoading) {
    return (
      <section className="py-16 bg-muted/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center mb-8">
            <div>
              <h2 className="text-3xl font-bold text-foreground mb-2">Active Requests</h2>
              <p className="text-muted-foreground">Live feed of current donation needs</p>
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="bg-card rounded-lg p-6 shadow-lg border">
                <Skeleton className="h-6 w-3/4 mb-4" />
                <Skeleton className="h-4 w-1/2 mb-2" />
                <Skeleton className="h-4 w-full mb-4" />
                <div className="flex space-x-3">
                  <Skeleton className="h-8 flex-1" />
                  <Skeleton className="h-8 w-20" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="py-16 bg-muted/30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 space-y-4 md:space-y-0">
          <div>
            <h2 className="text-3xl font-bold text-foreground mb-2">Active Requests</h2>
            <p className="text-muted-foreground">Live feed of current donation needs</p>
          </div>
          
          <div className="flex items-center space-x-4">
            <Select value={locationFilter} onValueChange={setLocationFilter}>
              <SelectTrigger className="w-48" data-testid="select-location-filter">
                <SelectValue placeholder="All Locations" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Locations</SelectItem>
                <SelectItem value="new york">New York, NY</SelectItem>
                <SelectItem value="los angeles">Los Angeles, CA</SelectItem>
                <SelectItem value="chicago">Chicago, IL</SelectItem>
                <SelectItem value="houston">Houston, TX</SelectItem>
              </SelectContent>
            </Select>
            
            <Select value={bloodTypeFilter} onValueChange={setBloodTypeFilter}>
              <SelectTrigger className="w-48" data-testid="select-blood-type-filter">
                <SelectValue placeholder="All Blood Types" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Blood Types</SelectItem>
                <SelectItem value="O-">O-</SelectItem>
                <SelectItem value="O+">O+</SelectItem>
                <SelectItem value="A-">A-</SelectItem>
                <SelectItem value="A+">A+</SelectItem>
                <SelectItem value="B-">B-</SelectItem>
                <SelectItem value="B+">B+</SelectItem>
                <SelectItem value="AB-">AB-</SelectItem>
                <SelectItem value="AB+">AB+</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        
        {filteredRequests.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-muted-foreground text-lg">No active requests found matching your filters.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredRequests.map((request) => (
              <RequestCard key={request.id} request={request} />
            ))}
          </div>
        )}
        
        {filteredRequests.length > 0 && (
          <div className="text-center mt-8">
            <Button 
              variant="outline" 
              size="lg"
              data-testid="button-load-more"
            >
              Load More Requests
            </Button>
          </div>
        )}
      </div>
    </section>
  );
}
