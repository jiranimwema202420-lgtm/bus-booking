import { UserRole } from "@/types";

export type Permission = 
  | "manage_all" // super_admin
  | "manage_fleet" // bus_manager
  | "manage_schedules" // bus_manager
  | "manage_bookings" // stage_manager
  | "check_in_passengers" // stage_manager, driver
  | "view_assigned_trips" // driver
  | "view_analytics" // super_admin, bus_manager
  | "view_customer_support"; // super_admin, bus_manager, stage_manager

const ROLE_PERMISSIONS: Record<UserRole, Permission[]> = {
  super_admin: ["manage_all", "view_analytics", "view_customer_support"],
  bus_manager: ["manage_fleet", "manage_schedules", "view_analytics", "view_customer_support"],
  stage_manager: ["manage_bookings", "check_in_passengers", "view_customer_support"],
  driver: ["view_assigned_trips", "check_in_passengers"],
  customer: []
};

export const hasPermission = (role: UserRole | undefined, permission: Permission): boolean => {
  if (!role) return false;
  if (role === "super_admin") return true; // Super admin can do everything
  return ROLE_PERMISSIONS[role].includes(permission);
};

export const canManageSchedules = (role: UserRole | undefined) => hasPermission(role, "manage_schedules");
export const canManageFleet = (role: UserRole | undefined) => hasPermission(role, "manage_fleet");
export const canManageBookings = (role: UserRole | undefined) => hasPermission(role, "manage_bookings");
export const canCheckIn = (role: UserRole | undefined) => hasPermission(role, "check_in_passengers");
export const isStaff = (role: UserRole | undefined) => 
  role && ["super_admin", "bus_manager", "stage_manager", "driver"].includes(role);
