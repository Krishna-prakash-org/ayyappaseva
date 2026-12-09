import { z } from "zod";

export const donationCreateSchema = z.object({
  donorName: z.string().trim().min(2, "Name is required").max(120),
  mobile: z
    .string()
    .trim()
    .regex(/^[0-9+\-\s]{8,16}$/, "Valid mobile number is required"),
  email: z.string().trim().email().optional().or(z.literal("")),
  amount: z.coerce
    .number()
    .int()
    .min(11, "Minimum donation is ₹11")
    .max(50000000, "Amount exceeds single online limit"),
  purpose: z.enum([
    "GENERAL",
    "CONSTRUCTION",
    "ANNADANAM",
    "POOJA_SPONSORSHIP",
    "SPECIAL",
  ]),
  message: z.string().trim().max(400).optional().or(z.literal("")),
  isAnonymous: z.boolean().default(false),
  consentToPublish: z.boolean().default(true),
  paymentMethod: z.enum([
    "UPI",
    "NET_BANKING",
    "CARD",
    "BANK_TRANSFER",
    "CASH_OFFLINE",
  ]),
  utrNumber: z.string().trim().max(80).optional().or(z.literal("")),
});

export const irumudiEnquirySchema = z.object({
  devoteeName: z.string().trim().min(2).max(120),
  mobile: z
    .string()
    .trim()
    .regex(/^[0-9+\-\s]{8,16}$/, "Valid mobile number is required"),
  email: z.string().trim().email().optional().or(z.literal("")),
  groupSize: z.coerce.number().int().min(1).max(200).default(1),
  preferredDate: z.string().trim().max(60).optional().or(z.literal("")),
  notes: z.string().trim().max(600).optional().or(z.literal("")),
});

export const annadanamEnquirySchema = z.object({
  sponsorName: z.string().trim().min(2).max(120),
  mobile: z
    .string()
    .trim()
    .regex(/^[0-9+\-\s]{8,16}$/, "Valid mobile number is required"),
  email: z.string().trim().email().optional().or(z.literal("")),
  preferredDate: z.string().trim().max(60).optional().or(z.literal("")),
  occasion: z.string().trim().max(150).optional().or(z.literal("")),
  amountPledged: z.coerce.number().int().min(0).max(10000000).optional(),
  guestCountEstimate: z.coerce.number().int().min(1).max(10000).optional(),
  notes: z.string().trim().max(600).optional().or(z.literal("")),
});

export const contactEnquirySchema = z.object({
  name: z.string().trim().min(2).max(120),
  mobile: z
    .string()
    .trim()
    .regex(/^[0-9+\-\s]{8,16}$/, "Valid mobile number is required"),
  email: z.string().trim().email().optional().or(z.literal("")),
  subject: z.string().trim().min(2).max(160),
  enquiryType: z
    .enum(["GENERAL", "SEVA", "DONATION", "VOLUNTEER"])
    .default("GENERAL"),
  message: z.string().trim().min(5).max(1000),
});

export const reviewSubmitSchema = z.object({
  devoteeName: z.string().trim().min(2).max(100),
  rating: z.coerce.number().int().min(1).max(5),
  reviewText: z.string().trim().min(5).max(800),
});
