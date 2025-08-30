import { sql } from 'drizzle-orm';
import {
  index,
  jsonb,
  pgTable,
  timestamp,
  varchar,
  text,
  integer,
  boolean,
  pgEnum,
} from "drizzle-orm/pg-core";
import { relations } from 'drizzle-orm';
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Session storage table - mandatory for Replit Auth
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// User storage table - mandatory for Replit Auth
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Enums
export const bloodTypeEnum = pgEnum('blood_type', ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-']);
export const urgencyLevelEnum = pgEnum('urgency_level', ['critical', 'urgent', 'normal']);
export const requestStatusEnum = pgEnum('request_status', ['active', 'fulfilled', 'expired', 'cancelled']);
export const donorStatusEnum = pgEnum('donor_status', ['available', 'unavailable', 'busy']);
export const requestTypeEnum = pgEnum('request_type', ['blood', 'organ', 'plasma']);

// Donors table
export const donors = pgTable("donors", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  bloodType: bloodTypeEnum("blood_type").notNull(),
  location: text("location").notNull(),
  phone: varchar("phone").notNull(),
  isBloodDonor: boolean("is_blood_donor").default(true),
  isOrganDonor: boolean("is_organ_donor").default(false),
  emergencyContact: boolean("emergency_contact").default(false),
  status: donorStatusEnum("status").default('available'),
  lastDonationDate: timestamp("last_donation_date"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Hospitals table
export const hospitals = pgTable("hospitals", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  name: varchar("name").notNull(),
  location: text("location").notNull(),
  phone: varchar("phone").notNull(),
  address: text("address"),
  verified: boolean("verified").default(false),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Requests table
export const requests = pgTable("requests", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  hospitalId: varchar("hospital_id").notNull().references(() => hospitals.id),
  requestType: requestTypeEnum("request_type").notNull(),
  bloodType: bloodTypeEnum("blood_type").notNull(),
  patientName: varchar("patient_name").notNull(),
  urgencyLevel: urgencyLevelEnum("urgency_level").notNull(),
  unitsNeeded: integer("units_needed").default(1),
  description: text("description"),
  status: requestStatusEnum("status").default('active'),
  deadline: timestamp("deadline"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Matches table
export const matches = pgTable("matches", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  requestId: varchar("request_id").notNull().references(() => requests.id),
  donorId: varchar("donor_id").notNull().references(() => donors.id),
  status: varchar("status").default('pending'), // pending, accepted, declined, completed
  contactShared: boolean("contact_shared").default(false),
  scheduledDate: timestamp("scheduled_date"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Relations
export const usersRelations = relations(users, ({ one }) => ({
  donor: one(donors, {
    fields: [users.id],
    references: [donors.userId],
  }),
  hospital: one(hospitals, {
    fields: [users.id],
    references: [hospitals.userId],
  }),
}));

export const donorsRelations = relations(donors, ({ one, many }) => ({
  user: one(users, {
    fields: [donors.userId],
    references: [users.id],
  }),
  matches: many(matches),
}));

export const hospitalsRelations = relations(hospitals, ({ one, many }) => ({
  user: one(users, {
    fields: [hospitals.userId],
    references: [users.id],
  }),
  requests: many(requests),
}));

export const requestsRelations = relations(requests, ({ one, many }) => ({
  hospital: one(hospitals, {
    fields: [requests.hospitalId],
    references: [hospitals.id],
  }),
  matches: many(matches),
}));

export const matchesRelations = relations(matches, ({ one }) => ({
  request: one(requests, {
    fields: [matches.requestId],
    references: [requests.id],
  }),
  donor: one(donors, {
    fields: [matches.donorId],
    references: [donors.id],
  }),
}));

// Insert schemas
export const insertDonorSchema = createInsertSchema(donors).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertHospitalSchema = createInsertSchema(hospitals).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  verified: true,
});

export const insertRequestSchema = createInsertSchema(requests).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  status: true,
});

export const insertMatchSchema = createInsertSchema(matches).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

// Types
export type UpsertUser = typeof users.$inferInsert;
export type User = typeof users.$inferSelect;
export type InsertDonor = z.infer<typeof insertDonorSchema>;
export type Donor = typeof donors.$inferSelect;
export type InsertHospital = z.infer<typeof insertHospitalSchema>;
export type Hospital = typeof hospitals.$inferSelect;
export type InsertRequest = z.infer<typeof insertRequestSchema>;
export type Request = typeof requests.$inferSelect;
export type InsertMatch = z.infer<typeof insertMatchSchema>;
export type Match = typeof matches.$inferSelect;

// Extended types with relations
export type DonorWithUser = Donor & { user: User };
export type HospitalWithUser = Hospital & { user: User };
export type RequestWithHospital = Request & { hospital: HospitalWithUser };
export type MatchWithDetails = Match & { 
  request: RequestWithHospital;
  donor: DonorWithUser;
};

// Extended user type for frontend
export type UserWithProfile = User & {
  userType: 'donor' | 'hospital' | 'user';
  donor?: DonorWithUser;
  hospital?: HospitalWithUser;
};
