import { z } from "zod";

export const KATHMANDU_VALLEY_MUNICIPALITIES = [
  "Kathmandu Metropolitan City",
  "Lalitpur Metropolitan City",
  "Bhaktapur Municipality",
  "Kirtipur Municipality",
  "Madhyapur Thimi Municipality",
  "Budhanilkantha Municipality",
  "Tokha Municipality",
  "Tarakeshwar Municipality",
  "Gokarneshwar Municipality",
  "Chandragiri Municipality",
  "Nagarjun Municipality",
  "Dakshinkali Municipality",
  "Suryabinayak Municipality"
] as const;

export const ROOM_CATEGORY_LABELS: Record<string, string> = {
  ROOM_SINGLE: "Room - Single",
  ROOM_DOUBLE: "Room - Double",
  BK: "BK (Bed + Kitchen)",
  BKH: "BKH (Bed + Kitchen + Hall)",
  APARTMENT: "Apartment",
  FULLY_FURNISHED: "Fully Furnished",
  HOSTEL: "Hostel"
};

export const registerSchema = z.object({
  fullName: z.string().min(2, "Full name is required"),
  email: z.string().email("Enter a valid email"),
  phone: z.string().min(7, "Enter a valid phone number"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  role: z.enum(["CUSTOMER", "OWNER"])
});

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1, "Password is required")
});

export const listingSchema = z.object({
  title: z.string().min(5),
  description: z.string().min(20),
  category: z.enum(["ROOM_SINGLE", "ROOM_DOUBLE", "BK", "BKH", "APARTMENT", "FULLY_FURNISHED", "HOSTEL"]),
  hostelType: z.enum(["GIRLS", "BOYS", "COED"]).optional(),
  sharingType: z.enum(["SINGLE_SITTER", "DOUBLE_SITTER", "TRIPLE_SITTER"]).optional(),
  rentAmount: z.number().int().positive(),
  waterElectricity: z.enum(["INCLUDED", "EXCLUDED"]),
  parkingAvailable: z.boolean(),
  bathroomType: z.enum(["ATTACHED", "COMMON"]),
  otherAmenities: z.array(z.string()).default([]),
  municipality: z.string().min(2),
  wardNumber: z.number().int().optional(),
  tole: z.string().min(2),
  landmark: z.string().optional(),
  latitude: z.number().optional(),
  longitude: z.number().optional(),
  images: z.array(z.string().url()).min(1, "At least one image is required")
});

export const bookingSchema = z.object({
  listingId: z.string(),
  moveInDate: z.string(), // ISO date string from the form
  message: z.string().optional()
});

export const COMMON_AMENITIES = [
  "WiFi",
  "Furnished",
  "CCTV",
  "Balcony",
  "Kitchen Access",
  "Rooftop Access",
  "24hr Water Supply",
  "Backup Power (Inverter)",
  "Near Bus Stop",
  "Meal Included"
];
