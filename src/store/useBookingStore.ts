import { create } from "zustand";
import { persist } from "zustand/middleware";
import { Schedule, Seat } from "@/types";

interface SearchCriteria {
  origin: string;
  destination: string;
  date: Date | null;
  passengers: number;
}

interface BookingState {
  searchCriteria: SearchCriteria;
  selectedSchedule: Schedule | null;
  selectedSeats: Seat[];
  setSearchCriteria: (criteria: Partial<SearchCriteria>) => void;
  setSelectedSchedule: (schedule: Schedule | null) => void;
  toggleSeatSelection: (seat: Seat) => void;
  clearSelection: () => void;
}

export const useBookingStore = create<BookingState>()(
  persist(
    (set) => ({
      searchCriteria: {
        origin: "",
        destination: "",
        date: null,
        passengers: 1,
      },
      selectedSchedule: null,
      selectedSeats: [],

      setSearchCriteria: (criteria) =>
        set((state) => ({
          searchCriteria: { ...state.searchCriteria, ...criteria },
        })),

      setSelectedSchedule: (schedule) => set({ selectedSchedule: schedule, selectedSeats: [] }),

      toggleSeatSelection: (seat) =>
        set((state) => {
          const isSelected = state.selectedSeats.some((s) => s.id === seat.id);
          if (isSelected) {
            return {
              selectedSeats: state.selectedSeats.filter((s) => s.id !== seat.id),
            };
          }
          // Check if we hit passenger limit
          if (state.selectedSeats.length >= state.searchCriteria.passengers) {
            return state; // Do not select more seats than passengers
          }
          return {
            selectedSeats: [...state.selectedSeats, seat],
          };
        }),

      clearSelection: () => set({ selectedSchedule: null, selectedSeats: [] }),
    }),
    {
      name: "booking-storage",
    }
  )
);
