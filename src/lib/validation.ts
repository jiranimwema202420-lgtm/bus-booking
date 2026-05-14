/**
 * LuxeBus Data Validation Library
 * Centralized validation logic for critical data structures.
 */

export interface ValidationResult {
  isValid: boolean;
  errors: Record<string, string>;
}

export const validatePhone = (phone: string): boolean => {
  // Kenyan phone format: 07... or +254...
  const phoneRegex = /^(?:254|\+254|0)?(7|1)\d{8}$/;
  return phoneRegex.test(phone.replace(/\s/g, ""));
};

export const validateEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

export const validateBookingData = (data: {
  passengerNames: Record<string, string>;
  selectedSeats: any[];
  phone: string;
}): ValidationResult => {
  const errors: Record<string, string> = {};

  if (!validatePhone(data.phone)) {
    errors.phone = "Invalid Kenyan phone number format.";
  }

  data.selectedSeats.forEach(seat => {
    if (!data.passengerNames[seat.id] || data.passengerNames[seat.id].trim().length < 2) {
      errors[`passenger_${seat.id}`] = `Name for seat ${seat.label} is required.`;
    }
  });

  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
};

export const validateVehicleData = (data: {
  plateNumber: string;
  capacity: number;
}): ValidationResult => {
  const errors: Record<string, string> = {};

  if (!data.plateNumber || data.plateNumber.length < 5) {
    errors.plateNumber = "Valid plate number is required.";
  }

  if (data.capacity < 1 || data.capacity > 60) {
    errors.capacity = "Capacity must be between 1 and 60.";
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
};

/**
 * Safe execution wrapper for async actions
 */
export async function safeExecute<T>(
  action: () => Promise<T>,
  errorMessage: string = "An unexpected error occurred"
): Promise<[T | null, string | null]> {
  try {
    const result = await action();
    return [result, null];
  } catch (error: any) {
    console.error("Operation failed:", error);
    const msg = error.message || errorMessage;
    return [null, msg];
  }
}
