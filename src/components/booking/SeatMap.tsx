"use client";

import { useBookingStore } from "@/store/useBookingStore";
import { Seat } from "@/types";
import { cn } from "@/lib/utils";

interface SeatMapProps {
  seats: Seat[];
  onSeatClick?: (seat: Seat) => void;
}

export default function SeatMap({ seats, onSeatClick }: SeatMapProps) {
  const { selectedSeats, toggleSeatSelection, searchCriteria } = useBookingStore();
  const maxPassengers = searchCriteria.passengers || 1;

  const handleSeatClick = (seat: Seat) => {
    if (seat.status !== "available") return;
    if (onSeatClick) {
      onSeatClick(seat);
    } else {
      toggleSeatSelection(seat);
    }
  };

  const isSelected = (seatId: string) => selectedSeats.some((s) => s.id === seatId);

  // Layout for a 9-seater luxury minibus
  // Typically: 
  // Driver | Passenger 1 (Front)
  // Row 1: Passenger 2 | Passenger 3 | Passenger 4
  // Row 2: Passenger 5 | Passenger 6 | Passenger 7
  // Row 3: Passenger 8 | Passenger 9

  const renderSeat = (seatId: string, label: string, className?: string) => {
    const seat = seats.find((s) => s.id === seatId) || {
      id: seatId,
      status: "available",
      scheduleId: "",
    } as Seat;

    const selected = isSelected(seat.id);
    const unavailable = seat.status === "booked" || seat.status === "locked";

    return (
      <button
        key={seat.id}
        disabled={unavailable}
        onClick={() => handleSeatClick(seat)}
        className={cn(
          "relative flex items-center justify-center w-14 h-16 rounded-t-xl rounded-b-md border-2 transition-all duration-200",
          "hover:scale-105 active:scale-95 disabled:hover:scale-100",
          selected
            ? "bg-primary border-primary text-primary-foreground shadow-[0_0_15px_rgba(var(--primary),0.5)]"
            : unavailable
            ? "bg-muted border-muted-foreground/20 text-muted-foreground opacity-50 cursor-not-allowed"
            : "bg-background/80 border-primary/30 text-foreground hover:border-primary hover:bg-primary/10",
          className
        )}
      >
        <span className="text-sm font-bold z-10">{label}</span>
        {/* Seat cushion visual detail */}
        <div className="absolute bottom-1 w-10 h-3 rounded bg-black/10 dark:bg-white/10" />
      </button>
    );
  };

  return (
    <div className="flex flex-col items-center gap-8 p-6 glass-card rounded-2xl w-full max-w-sm mx-auto">
      <div className="w-full flex justify-between items-center px-4 mb-4 border-b border-white/10 pb-4">
        <div className="text-muted-foreground font-semibold">Front</div>
        <div className="w-16 h-16 rounded-full bg-border flex items-center justify-center text-xs text-muted-foreground">Driver</div>
      </div>

      {/* Front Passenger */}
      <div className="w-full flex justify-end pr-4">
        {renderSeat("1", "1")}
      </div>

      {/* Row 1 */}
      <div className="w-full flex justify-between px-4">
        {renderSeat("2", "2")}
        <div className="flex gap-4">
          {renderSeat("3", "3")}
          {renderSeat("4", "4")}
        </div>
      </div>

      {/* Row 2 */}
      <div className="w-full flex justify-between px-4">
        {renderSeat("5", "5")}
        <div className="flex gap-4">
          {renderSeat("6", "6")}
          {renderSeat("7", "7")}
        </div>
      </div>

      {/* Row 3 (Back) */}
      <div className="w-full flex justify-center gap-6 px-4">
        {renderSeat("8", "8")}
        {renderSeat("9", "9")}
      </div>

      <div className="w-full mt-6 pt-6 border-t border-white/10 grid grid-cols-3 gap-2 text-xs font-medium text-center">
        <div className="flex flex-col items-center gap-2">
          <div className="w-6 h-6 rounded bg-background border-2 border-primary/30" />
          <span>Available</span>
        </div>
        <div className="flex flex-col items-center gap-2">
          <div className="w-6 h-6 rounded bg-primary border-2 border-primary" />
          <span>Selected</span>
        </div>
        <div className="flex flex-col items-center gap-2">
          <div className="w-6 h-6 rounded bg-muted border-2 border-muted-foreground/20 opacity-50" />
          <span>Booked</span>
        </div>
      </div>

      <div className="text-sm text-muted-foreground w-full text-center">
        Selected: {selectedSeats.length} / {maxPassengers} Passengers
      </div>
    </div>
  );
}
