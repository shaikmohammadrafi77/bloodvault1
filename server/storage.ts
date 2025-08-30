import {
  users,
  donors,
  hospitals,
  requests,
  matches,
  type User,
  type UpsertUser,
  type InsertDonor,
  type Donor,
  type DonorWithUser,
  type InsertHospital,
  type Hospital,
  type HospitalWithUser,
  type InsertRequest,
  type Request,
  type RequestWithHospital,
  type InsertMatch,
  type Match,
  type MatchWithDetails,
} from "@shared/schema";
import { db } from "./db";
import { eq, and, desc, asc, sql, ne } from "drizzle-orm";

export interface IStorage {
  // User operations - mandatory for Replit Auth
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  
  // Donor operations
  createDonor(donor: InsertDonor): Promise<Donor>;
  getDonor(id: string): Promise<DonorWithUser | undefined>;
  getDonorByUserId(userId: string): Promise<DonorWithUser | undefined>;
  updateDonorStatus(id: string, status: 'available' | 'unavailable' | 'busy'): Promise<void>;
  findCompatibleDonors(bloodType: string, location: string): Promise<DonorWithUser[]>;
  
  // Hospital operations
  createHospital(hospital: InsertHospital): Promise<Hospital>;
  getHospital(id: string): Promise<HospitalWithUser | undefined>;
  getHospitalByUserId(userId: string): Promise<HospitalWithUser | undefined>;
  
  // Request operations
  createRequest(request: InsertRequest): Promise<Request>;
  getRequest(id: string): Promise<RequestWithHospital | undefined>;
  getActiveRequests(): Promise<RequestWithHospital[]>;
  getRequestsByHospital(hospitalId: string): Promise<RequestWithHospital[]>;
  updateRequestStatus(id: string, status: 'active' | 'fulfilled' | 'expired' | 'cancelled'): Promise<void>;
  
  // Match operations
  createMatch(match: InsertMatch): Promise<Match>;
  getMatch(id: string): Promise<MatchWithDetails | undefined>;
  getMatchesByDonor(donorId: string): Promise<MatchWithDetails[]>;
  getMatchesByRequest(requestId: string): Promise<MatchWithDetails[]>;
  updateMatchStatus(id: string, status: string): Promise<void>;
  
  // Matching algorithm
  findMatches(requestId: string): Promise<DonorWithUser[]>;
}

export class DatabaseStorage implements IStorage {
  // User operations
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  // Donor operations
  async createDonor(donorData: InsertDonor): Promise<Donor> {
    const [donor] = await db.insert(donors).values(donorData).returning();
    return donor;
  }

  async getDonor(id: string): Promise<DonorWithUser | undefined> {
    const [result] = await db
      .select()
      .from(donors)
      .leftJoin(users, eq(donors.userId, users.id))
      .where(eq(donors.id, id));
    
    if (!result || !result.users) return undefined;
    
    return {
      ...result.donors,
      user: result.users,
    };
  }

  async getDonorByUserId(userId: string): Promise<DonorWithUser | undefined> {
    const [result] = await db
      .select()
      .from(donors)
      .leftJoin(users, eq(donors.userId, users.id))
      .where(eq(donors.userId, userId));
    
    if (!result || !result.users) return undefined;
    
    return {
      ...result.donors,
      user: result.users,
    };
  }

  async updateDonorStatus(id: string, status: 'available' | 'unavailable' | 'busy'): Promise<void> {
    await db.update(donors).set({ status, updatedAt: new Date() }).where(eq(donors.id, id));
  }

  async findCompatibleDonors(bloodType: string, location: string): Promise<DonorWithUser[]> {
    // Blood compatibility matrix
    const compatibilityMap: Record<string, string[]> = {
      'A+': ['A+', 'A-', 'O+', 'O-'],
      'A-': ['A-', 'O-'],
      'B+': ['B+', 'B-', 'O+', 'O-'],
      'B-': ['B-', 'O-'],
      'AB+': ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'],
      'AB-': ['A-', 'B-', 'AB-', 'O-'],
      'O+': ['O+', 'O-'],
      'O-': ['O-'],
    };

    const compatibleTypes = compatibilityMap[bloodType] || [];
    
    const results = await db
      .select()
      .from(donors)
      .leftJoin(users, eq(donors.userId, users.id))
      .where(
        and(
          sql`${donors.bloodType} = ANY(${compatibleTypes})`,
          eq(donors.status, 'available'),
          eq(donors.isBloodDonor, true),
          sql`${donors.location} ILIKE ${'%' + location + '%'}`
        )
      )
      .orderBy(asc(donors.lastDonationDate));

    return results
      .filter(result => result.users)
      .map(result => ({
        ...result.donors,
        user: result.users!,
      }));
  }

  // Hospital operations
  async createHospital(hospitalData: InsertHospital): Promise<Hospital> {
    const [hospital] = await db.insert(hospitals).values(hospitalData).returning();
    return hospital;
  }

  async getHospital(id: string): Promise<HospitalWithUser | undefined> {
    const [result] = await db
      .select()
      .from(hospitals)
      .leftJoin(users, eq(hospitals.userId, users.id))
      .where(eq(hospitals.id, id));
    
    if (!result || !result.users) return undefined;
    
    return {
      ...result.hospitals,
      user: result.users,
    };
  }

  async getHospitalByUserId(userId: string): Promise<HospitalWithUser | undefined> {
    const [result] = await db
      .select()
      .from(hospitals)
      .leftJoin(users, eq(hospitals.userId, users.id))
      .where(eq(hospitals.userId, userId));
    
    if (!result || !result.users) return undefined;
    
    return {
      ...result.hospitals,
      user: result.users,
    };
  }

  // Request operations
  async createRequest(requestData: InsertRequest): Promise<Request> {
    const [request] = await db.insert(requests).values(requestData).returning();
    return request;
  }

  async getRequest(id: string): Promise<RequestWithHospital | undefined> {
    const [result] = await db
      .select()
      .from(requests)
      .leftJoin(hospitals, eq(requests.hospitalId, hospitals.id))
      .leftJoin(users, eq(hospitals.userId, users.id))
      .where(eq(requests.id, id));
    
    if (!result || !result.hospitals || !result.users) return undefined;
    
    return {
      ...result.requests,
      hospital: {
        ...result.hospitals,
        user: result.users,
      },
    };
  }

  async getActiveRequests(): Promise<RequestWithHospital[]> {
    const results = await db
      .select()
      .from(requests)
      .leftJoin(hospitals, eq(requests.hospitalId, hospitals.id))
      .leftJoin(users, eq(hospitals.userId, users.id))
      .where(eq(requests.status, 'active'))
      .orderBy(
        sql`CASE 
          WHEN ${requests.urgencyLevel} = 'critical' THEN 1
          WHEN ${requests.urgencyLevel} = 'urgent' THEN 2
          ELSE 3
        END`,
        desc(requests.createdAt)
      );

    return results
      .filter(result => result.hospitals && result.users)
      .map(result => ({
        ...result.requests,
        hospital: {
          ...result.hospitals!,
          user: result.users!,
        },
      }));
  }

  async getRequestsByHospital(hospitalId: string): Promise<RequestWithHospital[]> {
    const results = await db
      .select()
      .from(requests)
      .leftJoin(hospitals, eq(requests.hospitalId, hospitals.id))
      .leftJoin(users, eq(hospitals.userId, users.id))
      .where(eq(requests.hospitalId, hospitalId))
      .orderBy(desc(requests.createdAt));

    return results
      .filter(result => result.hospitals && result.users)
      .map(result => ({
        ...result.requests,
        hospital: {
          ...result.hospitals!,
          user: result.users!,
        },
      }));
  }

  async updateRequestStatus(id: string, status: 'active' | 'fulfilled' | 'expired' | 'cancelled'): Promise<void> {
    await db.update(requests).set({ status, updatedAt: new Date() }).where(eq(requests.id, id));
  }

  // Match operations
  async createMatch(matchData: InsertMatch): Promise<Match> {
    const [match] = await db.insert(matches).values(matchData).returning();
    return match;
  }

  async getMatch(id: string): Promise<MatchWithDetails | undefined> {
    const [result] = await db
      .select()
      .from(matches)
      .leftJoin(requests, eq(matches.requestId, requests.id))
      .leftJoin(hospitals, eq(requests.hospitalId, hospitals.id))
      .leftJoin(users, eq(hospitals.userId, users.id))
      .leftJoin(donors, eq(matches.donorId, donors.id))
      .leftJoin(users, eq(donors.userId, users.id))
      .where(eq(matches.id, id));
    
    if (!result || !result.requests || !result.hospitals || !result.donors) return undefined;
    
    return {
      ...result.matches,
      request: {
        ...result.requests,
        hospital: {
          ...result.hospitals,
          user: result.users!,
        },
      },
      donor: {
        ...result.donors,
        user: result.users!,
      },
    };
  }

  async getMatchesByDonor(donorId: string): Promise<MatchWithDetails[]> {
    const results = await db
      .select()
      .from(matches)
      .leftJoin(requests, eq(matches.requestId, requests.id))
      .leftJoin(hospitals, eq(requests.hospitalId, hospitals.id))
      .leftJoin(users, eq(hospitals.userId, users.id))
      .leftJoin(donors, eq(matches.donorId, donors.id))
      .leftJoin(users, eq(donors.userId, users.id))
      .where(eq(matches.donorId, donorId))
      .orderBy(desc(matches.createdAt));

    return results
      .filter(result => result.requests && result.hospitals && result.donors && result.users)
      .map(result => ({
        ...result.matches,
        request: {
          ...result.requests!,
          hospital: {
            ...result.hospitals!,
            user: result.users!,
          },
        },
        donor: {
          ...result.donors!,
          user: result.users!,
        },
      }));
  }

  async getMatchesByRequest(requestId: string): Promise<MatchWithDetails[]> {
    const results = await db
      .select()
      .from(matches)
      .leftJoin(requests, eq(matches.requestId, requests.id))
      .leftJoin(hospitals, eq(requests.hospitalId, hospitals.id))
      .leftJoin(users, eq(hospitals.userId, users.id))
      .leftJoin(donors, eq(matches.donorId, donors.id))
      .leftJoin(users, eq(donors.userId, users.id))
      .where(eq(matches.requestId, requestId))
      .orderBy(desc(matches.createdAt));

    return results
      .filter(result => result.requests && result.hospitals && result.donors && result.users)
      .map(result => ({
        ...result.matches,
        request: {
          ...result.requests!,
          hospital: {
            ...result.hospitals!,
            user: result.users!,
          },
        },
        donor: {
          ...result.donors!,
          user: result.users!,
        },
      }));
  }

  async updateMatchStatus(id: string, status: string): Promise<void> {
    await db.update(matches).set({ status, updatedAt: new Date() }).where(eq(matches.id, id));
  }

  // Matching algorithm
  async findMatches(requestId: string): Promise<DonorWithUser[]> {
    const request = await this.getRequest(requestId);
    if (!request) return [];

    return this.findCompatibleDonors(request.bloodType, request.hospital.location);
  }
}

export const storage = new DatabaseStorage();
