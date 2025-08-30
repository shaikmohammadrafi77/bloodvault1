import { HandHeart, Share, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import type { RequestWithHospital } from "@shared/schema";
import { formatDistanceToNow } from "date-fns";

interface RequestCardProps {
  request: RequestWithHospital;
}

export function RequestCard({ request }: RequestCardProps) {
  const getUrgencyColor = (urgency: string) => {
    switch (urgency) {
      case 'critical':
        return 'bg-destructive text-destructive-foreground';
      case 'urgent':
        return 'bg-orange-500 text-white';
      default:
        return 'bg-primary text-primary-foreground';
    }
  };

  const getBorderColor = (urgency: string) => {
    switch (urgency) {
      case 'critical':
        return 'border-l-destructive';
      case 'urgent':
        return 'border-l-orange-500';
      default:
        return 'border-l-primary';
    }
  };

  const timeAgo = formatDistanceToNow(new Date(request.createdAt || Date.now()), { addSuffix: true });

  return (
    <div className={`bg-card border-l-4 ${getBorderColor(request.urgencyLevel)} rounded-lg p-6 shadow-lg border`}>
      <div className="flex justify-between items-start mb-4">
        <div className="flex items-center space-x-2">
          <Badge className={getUrgencyColor(request.urgencyLevel)}>
            {request.urgencyLevel.charAt(0).toUpperCase() + request.urgencyLevel.slice(1)}
          </Badge>
          <span className="text-2xl font-bold text-foreground" data-testid={`text-blood-type-${request.id}`}>
            {request.bloodType}
          </span>
        </div>
        <span className="text-sm text-muted-foreground flex items-center" data-testid={`text-time-${request.id}`}>
          <Clock size={14} className="mr-1" />
          {timeAgo}
        </span>
      </div>
      
      <h4 className="font-semibold text-foreground mb-2" data-testid={`text-hospital-${request.id}`}>
        {request.hospital.name}
      </h4>
      <p className="text-muted-foreground text-sm mb-3" data-testid={`text-location-${request.id}`}>
        {request.hospital.location}
      </p>
      <p className="text-sm text-foreground mb-4" data-testid={`text-description-${request.id}`}>
        {request.description || `${request.requestType.charAt(0).toUpperCase() + request.requestType.slice(1)} donation needed for ${request.patientName}.`}
      </p>
      
      <div className="flex space-x-3">
        <Button 
          className="flex-1 hover:opacity-90 transition-opacity" 
          size="sm"
          data-testid={`button-respond-${request.id}`}
        >
          <HandHeart className="mr-2" size={16} />
          Respond
        </Button>
        <Button 
          variant="secondary" 
          size="sm"
          data-testid={`button-share-${request.id}`}
        >
          <Share className="mr-2" size={16} />
          Share
        </Button>
      </div>
    </div>
  );
}
