export type UserRole = "customer" | "super_admin" | "bus_manager" | "stage_manager" | "driver";

export interface User {
  id: string;
  email: string;
  displayName: string;
  role: UserRole;
  phoneNumber?: string;
  isGuest?: boolean;
  createdAt: number;
}

export interface Vehicle {
  id: string;
  plateNumber: string;
  operatorId: string;
  capacity: number; // usually 9
  model: string;
  status: "active" | "maintenance" | "inactive";
  features: string[]; // e.g. ["AC", "WiFi", "Leather Seats"]
}

export interface Route {
  id: string;
  origin: string;
  destination: string;
  distance: number;
  estimatedDurationMinutes: number;
  basePrice: number;
  stops: string[];
}

export interface Schedule {
  id: string;
  routeId: string;
  vehicleId: string;
  departureTime: number; // Unix timestamp
  arrivalTime: number; // Unix timestamp
  status: "scheduled" | "boarding" | "departed" | "completed" | "cancelled";
  price: number;
  availableSeats: number;
}

export interface Seat {
  id: string; // e.g., "1A", "1B"
  scheduleId: string;
  status: "available" | "booked" | "locked";
  lockedUntil?: number; // for temporary locks during checkout
  userId?: string; // if booked or locked by a user
}

export interface Booking {
  id: string;
  userId: string;
  scheduleId: string;
  seatIds: string[];
  totalAmount: number;
  status: "pending" | "confirmed" | "cancelled";
  paymentStatus: "pending" | "paid" | "failed" | "refunded";
  paymentId?: string;
  createdAt: number;
}

export interface Payment {
  id: string; // Internal payment ID
  bookingId: string;
  amount: number;
  method: "mpesa_express";
  mpesaReceiptNumber?: string;
  phoneNumber: string;
  status: "pending" | "completed" | "failed";
  createdAt: number;
  updatedAt: number;
}
export interface Destination {
  id: string;
  name: string;
  slug: string;
  description: string;
  shortDescription: string;
  imageUrl: string;
  galleryImages: string[];
  isPopular: boolean;
  status: "published" | "draft";
  category: "coastal" | "upcountry" | "city" | "safari";
  weatherInfo?: string;
  bestTimeToVisit?: string;
  seoTitle?: string;
  seoDescription?: string;
  createdAt: number;
}

export interface AuditLog {
  id: string;
  adminId: string;
  adminName: string;
  action: string;
  targetId: string;
  targetType: "payment" | "booking" | "schedule" | "vehicle";
  details: string;
  timestamp: number;
}
