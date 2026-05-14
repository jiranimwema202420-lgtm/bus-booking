/**
 * Firestore Collection Names
 */
export const COLLECTIONS = {
  USERS: "users",
  VEHICLES: "vehicles",
  ROUTES: "routes",
  SCHEDULES: "schedules",
  BOOKINGS: "bookings",
  PAYMENTS: "payments",
  DESTINATIONS: "destinations",
  AUDIT_LOGS: "audit_logs",
} as const;

/**
 * Data Model Documentation
 * 
 * users: {
 *   email: string,
 *   displayName: string,
 *   role: "customer" | "admin" | "operator",
 *   phoneNumber?: string,
 *   createdAt: number
 * }
 * 
 * vehicles: {
 *   plateNumber: string,
 *   operatorId: string,
 *   capacity: number,
 *   model: string,
 *   status: "active" | "maintenance" | "inactive",
 *   features: string[]
 * }
 * 
 * routes: {
 *   origin: string,
 *   destination: string,
 *   distance: number,
 *   estimatedDurationMinutes: number,
 *   basePrice: number,
 *   stops: string[]
 * }
 * 
 * schedules: {
 *   routeId: string,
 *   vehicleId: string,
 *   departureTime: number,
 *   arrivalTime: number,
 *   status: "scheduled" | "boarding" | "departed" | "completed" | "cancelled",
 *   price: number,
 *   availableSeats: number
 * }
 * 
 * bookings: {
 *   userId: string,
 *   scheduleId: string,
 *   seatIds: string[],
 *   totalAmount: number,
 *   status: "pending" | "confirmed" | "cancelled",
 *   paymentStatus: "pending" | "paid" | "failed" | "refunded",
 *   createdAt: number
 * }
 */
