import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { insertDonorSchema, insertHospitalSchema, insertRequestSchema, insertMatchSchema } from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  await setupAuth(app);

  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      // Check if user is a donor or hospital
      const donor = await storage.getDonorByUserId(userId);
      const hospital = await storage.getHospitalByUserId(userId);

      res.json({
        ...user,
        donor,
        hospital,
        userType: donor ? 'donor' : hospital ? 'hospital' : 'user'
      });
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Donor routes
  app.post('/api/donors', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const donorData = insertDonorSchema.parse({ ...req.body, userId });
      
      const donor = await storage.createDonor(donorData);
      res.json(donor);
    } catch (error) {
      console.error("Error creating donor:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid donor data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create donor" });
    }
  });

  app.get('/api/donors/:id', async (req, res) => {
    try {
      const donor = await storage.getDonor(req.params.id);
      if (!donor) {
        return res.status(404).json({ message: "Donor not found" });
      }
      res.json(donor);
    } catch (error) {
      console.error("Error fetching donor:", error);
      res.status(500).json({ message: "Failed to fetch donor" });
    }
  });

  app.patch('/api/donors/:id/status', isAuthenticated, async (req: any, res) => {
    try {
      const { status } = req.body;
      if (!['available', 'unavailable', 'busy'].includes(status)) {
        return res.status(400).json({ message: "Invalid status" });
      }
      
      await storage.updateDonorStatus(req.params.id, status);
      res.json({ message: "Status updated successfully" });
    } catch (error) {
      console.error("Error updating donor status:", error);
      res.status(500).json({ message: "Failed to update donor status" });
    }
  });

  // Hospital routes
  app.post('/api/hospitals', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const hospitalData = insertHospitalSchema.parse({ ...req.body, userId });
      
      const hospital = await storage.createHospital(hospitalData);
      res.json(hospital);
    } catch (error) {
      console.error("Error creating hospital:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid hospital data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create hospital" });
    }
  });

  app.get('/api/hospitals/:id', async (req, res) => {
    try {
      const hospital = await storage.getHospital(req.params.id);
      if (!hospital) {
        return res.status(404).json({ message: "Hospital not found" });
      }
      res.json(hospital);
    } catch (error) {
      console.error("Error fetching hospital:", error);
      res.status(500).json({ message: "Failed to fetch hospital" });
    }
  });

  // Request routes
  app.post('/api/requests', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const hospital = await storage.getHospitalByUserId(userId);
      
      if (!hospital) {
        return res.status(403).json({ message: "Only hospitals can create requests" });
      }

      const requestData = insertRequestSchema.parse({ 
        ...req.body, 
        hospitalId: hospital.id 
      });
      
      const request = await storage.createRequest(requestData);
      
      // Automatically find and create matches
      const compatibleDonors = await storage.findMatches(request.id);
      
      // Create matches for compatible donors
      for (const donor of compatibleDonors.slice(0, 10)) { // Limit to top 10 matches
        await storage.createMatch({
          requestId: request.id,
          donorId: donor.id,
        });
      }
      
      res.json(request);
    } catch (error) {
      console.error("Error creating request:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid request data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create request" });
    }
  });

  app.get('/api/requests', async (req, res) => {
    try {
      const requests = await storage.getActiveRequests();
      res.json(requests);
    } catch (error) {
      console.error("Error fetching requests:", error);
      res.status(500).json({ message: "Failed to fetch requests" });
    }
  });

  app.get('/api/requests/:id', async (req, res) => {
    try {
      const request = await storage.getRequest(req.params.id);
      if (!request) {
        return res.status(404).json({ message: "Request not found" });
      }
      res.json(request);
    } catch (error) {
      console.error("Error fetching request:", error);
      res.status(500).json({ message: "Failed to fetch request" });
    }
  });

  app.get('/api/hospitals/:hospitalId/requests', isAuthenticated, async (req, res) => {
    try {
      const requests = await storage.getRequestsByHospital(req.params.hospitalId);
      res.json(requests);
    } catch (error) {
      console.error("Error fetching hospital requests:", error);
      res.status(500).json({ message: "Failed to fetch hospital requests" });
    }
  });

  app.patch('/api/requests/:id/status', isAuthenticated, async (req: any, res) => {
    try {
      const { status } = req.body;
      if (!['active', 'fulfilled', 'expired', 'cancelled'].includes(status)) {
        return res.status(400).json({ message: "Invalid status" });
      }
      
      await storage.updateRequestStatus(req.params.id, status);
      res.json({ message: "Status updated successfully" });
    } catch (error) {
      console.error("Error updating request status:", error);
      res.status(500).json({ message: "Failed to update request status" });
    }
  });

  // Match routes
  app.get('/api/matches/donor/:donorId', isAuthenticated, async (req, res) => {
    try {
      const matches = await storage.getMatchesByDonor(req.params.donorId);
      res.json(matches);
    } catch (error) {
      console.error("Error fetching donor matches:", error);
      res.status(500).json({ message: "Failed to fetch donor matches" });
    }
  });

  app.get('/api/matches/request/:requestId', isAuthenticated, async (req, res) => {
    try {
      const matches = await storage.getMatchesByRequest(req.params.requestId);
      res.json(matches);
    } catch (error) {
      console.error("Error fetching request matches:", error);
      res.status(500).json({ message: "Failed to fetch request matches" });
    }
  });

  app.patch('/api/matches/:id/status', isAuthenticated, async (req: any, res) => {
    try {
      const { status } = req.body;
      const validStatuses = ['pending', 'accepted', 'declined', 'completed'];
      
      if (!validStatuses.includes(status)) {
        return res.status(400).json({ message: "Invalid status" });
      }
      
      await storage.updateMatchStatus(req.params.id, status);
      
      // If match is accepted, mark others as declined
      if (status === 'accepted') {
        const match = await storage.getMatch(req.params.id);
        if (match) {
          const otherMatches = await storage.getMatchesByRequest(match.requestId);
          for (const otherMatch of otherMatches) {
            if (otherMatch.id !== req.params.id && otherMatch.status === 'pending') {
              await storage.updateMatchStatus(otherMatch.id, 'declined');
            }
          }
          
          // Mark request as fulfilled if match is completed
          if (status === 'completed') {
            await storage.updateRequestStatus(match.requestId, 'fulfilled');
          }
        }
      }
      
      res.json({ message: "Match status updated successfully" });
    } catch (error) {
      console.error("Error updating match status:", error);
      res.status(500).json({ message: "Failed to update match status" });
    }
  });

  // Stats endpoint
  app.get('/api/stats', async (req, res) => {
    try {
      // In a real app, these would be calculated from actual data
      const stats = {
        donors: '12,847',
        livesSaved: '2,156', 
        hospitals: '298',
        responseTime: '< 15min'
      };
      res.json(stats);
    } catch (error) {
      console.error("Error fetching stats:", error);
      res.status(500).json({ message: "Failed to fetch stats" });
    }
  });

  // Emergency route for public access
  app.post('/api/emergency-request', async (req, res) => {
    try {
      // This endpoint allows anonymous emergency requests
      // In production, this would need additional validation and security measures
      const emergencyData = {
        ...req.body,
        hospitalId: req.body.hospitalId || 'emergency-hospital-id', // Would need proper hospital selection
        urgencyLevel: 'critical' as const,
        status: 'active' as const,
      };
      
      const requestData = insertRequestSchema.parse(emergencyData);
      const request = await storage.createRequest(requestData);
      
      // Find and notify compatible donors immediately
      const compatibleDonors = await storage.findMatches(request.id);
      
      // Create matches for emergency request
      for (const donor of compatibleDonors.slice(0, 20)) { // More matches for emergency
        await storage.createMatch({
          requestId: request.id,
          donorId: donor.id,
        });
      }
      
      res.json({ 
        message: "Emergency request created successfully",
        requestId: request.id,
        matchesFound: compatibleDonors.length 
      });
    } catch (error) {
      console.error("Error creating emergency request:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid emergency request data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create emergency request" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
