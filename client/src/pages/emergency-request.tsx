import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import Header from "@/components/header";
import Footer from "@/components/footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Ambulance, Clock } from "lucide-react";

const emergencyRequestSchema = z.object({
  requestType: z.enum(['blood', 'organ', 'plasma']),
  bloodType: z.enum(['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-']),
  patientName: z.string().min(2, "Patient name is required"),
  hospitalId: z.string().min(1, "Hospital is required"),
  location: z.string().min(3, "Location is required"),
  urgencyLevel: z.enum(['critical', 'urgent', 'normal']),
  unitsNeeded: z.number().min(1).max(10),
  description: z.string().optional(),
});

type EmergencyRequestData = z.infer<typeof emergencyRequestSchema>;

export default function EmergencyRequest() {
  const { toast } = useToast();

  const form = useForm<EmergencyRequestData>({
    resolver: zodResolver(emergencyRequestSchema),
    defaultValues: {
      requestType: 'blood',
      bloodType: 'A+',
      patientName: '',
      hospitalId: 'emergency-hospital-id', // This would be selected from a list in production
      location: '',
      urgencyLevel: 'critical',
      unitsNeeded: 1,
      description: '',
    },
  });

  const emergencyRequestMutation = useMutation({
    mutationFn: async (data: EmergencyRequestData) => {
      const response = await apiRequest("POST", "/api/emergency-request", data);
      return response.json();
    },
    onSuccess: (data) => {
      toast({
        title: "Emergency Request Submitted",
        description: `Request created successfully. ${data.matchesFound} potential donors found.`,
      });
      form.reset();
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to submit emergency request. Please try again.",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: EmergencyRequestData) => {
    emergencyRequestMutation.mutate(data);
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <div className="py-16 bg-muted/50">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h1 className="text-3xl font-bold text-foreground mb-4 flex items-center justify-center">
              <Ambulance className="mr-3 text-destructive" size={32} />
              Emergency Request Portal
            </h1>
            <p className="text-muted-foreground text-lg">Quick access for urgent blood and organ needs</p>
          </div>

          <Card className="shadow-lg border border-border">
            <CardHeader>
              <CardTitle className="text-2xl text-destructive flex items-center">
                <Clock className="mr-2" size={24} />
                Emergency Blood/Organ Request
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <FormField
                      control={form.control}
                      name="requestType"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Request Type</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger data-testid="select-request-type">
                                <SelectValue />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="blood">Blood Donation</SelectItem>
                              <SelectItem value="organ">Organ Donation</SelectItem>
                              <SelectItem value="plasma">Plasma Donation</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={form.control}
                      name="bloodType"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Blood Type</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger data-testid="select-blood-type">
                                <SelectValue />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="A+">A+</SelectItem>
                              <SelectItem value="A-">A-</SelectItem>
                              <SelectItem value="B+">B+</SelectItem>
                              <SelectItem value="B-">B-</SelectItem>
                              <SelectItem value="AB+">AB+</SelectItem>
                              <SelectItem value="AB-">AB-</SelectItem>
                              <SelectItem value="O+">O+</SelectItem>
                              <SelectItem value="O-">O-</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={form.control}
                      name="patientName"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Patient Name</FormLabel>
                          <FormControl>
                            <Input 
                              placeholder="Enter patient name" 
                              {...field}
                              data-testid="input-patient-name"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={form.control}
                      name="location"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Location</FormLabel>
                          <FormControl>
                            <Input 
                              placeholder="City, State" 
                              {...field}
                              data-testid="input-location"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={form.control}
                      name="urgencyLevel"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Urgency Level</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger data-testid="select-urgency">
                                <SelectValue />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="critical" className="text-destructive">
                                Critical (&lt; 2 hours)
                              </SelectItem>
                              <SelectItem value="urgent">
                                Urgent (&lt; 6 hours)
                              </SelectItem>
                              <SelectItem value="normal">
                                Normal (&lt; 24 hours)
                              </SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={form.control}
                      name="unitsNeeded"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Units Needed</FormLabel>
                          <FormControl>
                            <Input 
                              type="number" 
                              min="1" 
                              max="10" 
                              {...field}
                              onChange={(e) => field.onChange(parseInt(e.target.value) || 1)}
                              data-testid="input-units-needed"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  
                  <FormField
                    control={form.control}
                    name="description"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Additional Details</FormLabel>
                        <FormControl>
                          <Textarea 
                            rows={4} 
                            placeholder="Provide any additional medical details or special requirements" 
                            {...field}
                            data-testid="textarea-description"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <div className="flex flex-col sm:flex-row gap-4">
                    <Button 
                      type="submit" 
                      variant="destructive"
                      className="flex-1 emergency-pulse font-semibold py-4"
                      disabled={emergencyRequestMutation.isPending}
                      data-testid="button-submit-emergency"
                    >
                      <Ambulance className="mr-2" size={20} />
                      {emergencyRequestMutation.isPending ? 'Submitting...' : 'Submit Emergency Request'}
                    </Button>
                    <Button 
                      type="button" 
                      variant="secondary"
                      className="py-4 px-6"
                      data-testid="button-schedule-later"
                    >
                      Schedule for Later
                    </Button>
                  </div>
                </form>
              </Form>
            </CardContent>
          </Card>
        </div>
      </div>
      
      <Footer />
    </div>
  );
}
