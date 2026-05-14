"use client";

import { useEffect, useState } from "react";
import { useBookingStore } from "@/store/useBookingStore";
import { dbService } from "@/services/db.service";
import { COLLECTIONS } from "@/lib/firebase/models";
import { Schedule, Booking, Seat, Vehicle } from "@/types";
import { 
  Loader2, 
  ArrowLeft, 
  Bus, 
  Clock, 
  MapPin, 
  Search, 
  ChevronRight, 
  Info, 
  Wifi, 
  Wind, 
  ShieldCheck, 
  Zap,
  Star,
  Users,
  Calendar,
  ArrowRight,
  Ticket
} from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card } from "../../components/ui/card";
import SeatMap from "@/components/booking/SeatMap";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import BookingStepper from "@/components/booking/BookingStepper";
import BackButton from "@/components/shared/BackButton";

export default function SearchPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const tripId = searchParams.get("trip");
  
  const { searchCriteria, selectedSchedule, setSelectedSchedule, selectedSeats, clearSelection } = useBookingStore();
  const [schedules, setSchedules] = useState<(Schedule & { vehicle?: Vehicle })[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [bookedSeats, setBookedSeats] = useState<string[]>([]);


  useEffect(() => {
    const fetchSchedules = async () => {
      setIsLoading(true);
      try {
        const [allSchedules, allVehicles] = await Promise.all([
          dbService.getAll<Schedule>(COLLECTIONS.SCHEDULES),
          dbService.getAll<Vehicle>(COLLECTIONS.VEHICLES)
        ]);
        
        const enriched = allSchedules
          .filter(s => {
            const routeMatch = !searchCriteria.origin || !searchCriteria.destination || 
              (s.routeId.toLowerCase().includes(searchCriteria.origin.toLowerCase()) && 
               s.routeId.toLowerCase().includes(searchCriteria.destination.toLowerCase()));
            
            const dateMatch = !searchCriteria.date || 
              new Date(s.departureTime).toDateString() === searchCriteria.date.toDateString();
              
            return routeMatch && dateMatch && s.status === "scheduled";
          })
          .map(s => ({
            ...s,
            vehicle: allVehicles.find(v => v.id === s.vehicleId)
          }));
        
        const sorted = enriched.sort((a, b) => a.departureTime - b.departureTime);
        setSchedules(sorted);

        // Sync with URL if tripId exists
        if (tripId && !selectedSchedule) {
          const matched = sorted.find(s => s.id === tripId);
          if (matched) setSelectedSchedule(matched);
        }
      } catch (error) {
        toast.error("Failed to load available trips");
      } finally {
        setIsLoading(false);
      }
    };

    fetchSchedules();
  }, [searchCriteria, tripId]);

  useEffect(() => {
    if (!tripId && selectedSchedule) {
      setSelectedSchedule(null);
    }
  }, [tripId, selectedSchedule, setSelectedSchedule]);

  useEffect(() => {
    if (selectedSchedule) {
      const fetchBookedSeats = async () => {
        try {
          const allBookings = await dbService.getAll<Booking>(COLLECTIONS.BOOKINGS);
          const scheduleBookings = allBookings.filter(b => b.scheduleId === selectedSchedule.id && b.status !== "cancelled");
          const seats = scheduleBookings.flatMap(b => b.seatIds);
          setBookedSeats(seats);
        } catch (error) {
          console.error("Error fetching booked seats:", error);
        }
      };
      fetchBookedSeats();
    } else {
      setBookedSeats([]);
    }
  }, [selectedSchedule]);

  const handleSelectSchedule = (schedule: Schedule) => {
    setSelectedSchedule(schedule);
    router.push(`?trip=${schedule.id}`, { scroll: false });
    
    if (window.innerWidth < 1024) {
      setTimeout(() => {
        document.getElementById("seat-selection")?.scrollIntoView({ behavior: "smooth" });
      }, 100);
    }
  };

  const handleProceedToCheckout = () => {
    if (selectedSeats.length === 0) {
      toast.error("Please select at least one seat.");
      return;
    }
    router.push("/checkout");
  };

  const mapSeats = (): Seat[] => {
    const seats: Seat[] = [];
    for (let i = 1; i <= 9; i++) {
      const id = i.toString();
      seats.push({
        id,
        scheduleId: selectedSchedule?.id || "",
        status: bookedSeats.includes(id) ? "booked" : "available"
      });
    }
    return seats;
  };

  if (isLoading) {
    return (
      <div className="flex h-[80vh] w-full flex-col items-center justify-center gap-6">
        <div className="relative">
          <Loader2 className="h-16 w-16 animate-spin text-primary opacity-20" />
          <Bus className="h-8 w-8 text-primary absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 animate-bounce" />
        </div>
        <div className="text-center space-y-2">
          <p className="text-2xl font-black tracking-tighter">Searching Luxury Fleet...</p>
          <p className="text-muted-foreground text-sm font-medium">Matching your journey with our 5-star service.</p>
        </div>
      </div>
    );
  }
  return (
    <div className="container mx-auto px-4 py-8 md:py-16">
      <BookingStepper currentStep={selectedSchedule ? 2 : 1} />
      
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 mb-12">
        <div className="flex items-center gap-6">
          <BackButton label={tripId ? "Change Trip" : "Home"} className="mb-0" />
          <div>
            <span className="text-primary font-bold tracking-widest text-[10px] uppercase mb-1 block">Travel Route</span>
            <h1 className="text-3xl md:text-5xl font-black tracking-tighter flex items-center gap-3">
              {searchCriteria.origin || "Nairobi"} 
              <ArrowRight className="h-6 w-6 text-primary opacity-30" /> 
              {searchCriteria.destination || "Mombasa"}
            </h1>
            <div className="flex items-center gap-4 text-sm font-medium text-muted-foreground mt-2">
              <span className="flex items-center gap-1.5"><Calendar className="h-4 w-4 text-primary" /> {searchCriteria.date ? format(searchCriteria.date, "EEEE, MMMM do") : "Today"}</span>
              <span className="w-1.5 h-1.5 rounded-full bg-white/10" />
              <span className="flex items-center gap-1.5"><Users className="h-4 w-4 text-primary" /> {searchCriteria.passengers} Passengers</span>
            </div>
          </div>
        </div>
        <Link href="/" className="h-12 px-6 rounded-2xl glass border-white/10 text-xs font-bold uppercase tracking-widest flex items-center hover:bg-white/5 transition-all">
          Modify Search
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        {/* Trip List */}
        <div className="lg:col-span-8 space-y-6">
          {schedules.length === 0 ? (
            <div className="glass-card p-20 text-center rounded-3xl border-dashed border-white/10">
              <div className="w-20 h-20 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-6">
                <Search className="h-10 w-10 text-muted-foreground/30" />
              </div>
              <h3 className="text-2xl font-bold mb-2">No Matching Trips</h3>
              <p className="text-muted-foreground max-w-sm mx-auto">Our luxury fleet is currently fully booked or unscheduled for this specific date and route.</p>
              <Button onClick={() => router.push("/")} variant="outline" className="mt-8 rounded-xl h-12 px-8">Return Home</Button>
            </div>
          ) : (
            schedules.map((schedule) => (
              <div 
                key={schedule.id}
                onClick={() => handleSelectSchedule(schedule)}
                className={cn(
                  "glass-card rounded-3xl cursor-pointer transition-all duration-500 border relative overflow-hidden group",
                  selectedSchedule?.id === schedule.id 
                    ? "border-primary bg-primary/5 ring-1 ring-primary/20 shadow-2xl shadow-primary/10" 
                    : "border-white/5 hover:border-primary/30"
                )}
              >
                <div className="p-8">
                  <div className="flex flex-col md:flex-row justify-between gap-10">
                    {/* Time & Route Info */}
                    <div className="flex-1 flex items-center gap-8">
                      <div className="space-y-1">
                        <span className="text-4xl font-black tracking-tight">{format(new Date(schedule.departureTime), "HH:mm")}</span>
                        <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground text-center">{format(new Date(schedule.departureTime), "EEE, MMM dd")}</p>
                      </div>
                      
                      <div className="flex-1 flex flex-col items-center gap-2 px-4 relative">
                        <div className="flex items-center gap-2 text-[10px] font-bold text-primary uppercase tracking-widest mb-1">
                          <Clock className="h-3 w-3" /> 8h 30m
                        </div>
                        <div className="h-1 w-full bg-white/5 rounded-full relative">
                          <div className="absolute top-1/2 -translate-y-1/2 left-0 w-2.5 h-2.5 rounded-full bg-primary ring-4 ring-primary/20" />
                          <div className="absolute top-1/2 -translate-y-1/2 right-0 w-2.5 h-2.5 rounded-full bg-white/20" />
                        </div>
                        <span className="text-[10px] text-muted-foreground font-bold tracking-widest uppercase mt-1">Direct Flight</span>
                      </div>

                      <div className="space-y-1 text-right">
                        <span className="text-4xl font-black tracking-tight opacity-40">{format(new Date(schedule.arrivalTime), "HH:mm")}</span>
                        <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground text-center">Arrival</p>
                      </div>
                    </div>

                    {/* Price & Action */}
                    <div className="md:w-64 md:border-l border-white/10 md:pl-10 flex flex-col justify-center items-end gap-6">
                      <div className="text-right">
                        <div className="flex items-center justify-end gap-2 text-yellow-500 mb-1">
                          <Star className="h-3 w-3 fill-yellow-500" />
                          <span className="text-[10px] font-black uppercase tracking-widest">VIP Experience</span>
                        </div>
                        <span className="text-4xl font-black text-primary tracking-tighter">KES {schedule.price.toLocaleString()}</span>
                        <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest mt-1">{schedule.availableSeats} Seats Available</p>
                      </div>
                      <Button 
                        className={cn(
                          "w-full h-12 rounded-2xl font-bold uppercase tracking-widest text-xs transition-all",
                          selectedSchedule?.id === schedule.id ? "bg-primary text-primary-foreground" : "bg-white/5 border-white/10 hover:bg-primary hover:text-primary-foreground"
                        )}
                      >
                        {selectedSchedule?.id === schedule.id ? 'Journey Selected' : 'Select Journey'}
                      </Button>
                    </div>
                  </div>

                  {/* Vehicle Features Footer */}
                  <div className="mt-8 pt-6 border-t border-white/5 flex items-center justify-between">
                    <div className="flex items-center gap-6">
                      <div className="flex items-center gap-2">
                        <Bus className="h-4 w-4 text-muted-foreground" />
                        <span className="text-xs font-bold text-muted-foreground">{schedule.vehicle?.model || "Mercedes Sprinter VIP"}</span>
                      </div>
                      <div className="h-1 w-1 rounded-full bg-white/10" />
                      <div className="flex items-center gap-3">
                        {schedule.vehicle?.features.map((f) => (
                          <div key={f} className="p-1.5 rounded-lg bg-white/5 text-muted-foreground" title={f}>
                            {f === "WiFi" && <Wifi className="h-3.5 w-3.5" />}
                            {f === "AC" && <Wind className="h-3.5 w-3.5" />}
                            {f === "USB" && <Zap className="h-3.5 w-3.5" />}
                            {f === "VIP" && <ShieldCheck className="h-3.5 w-3.5" />}
                          </div>
                        ))}
                      </div>
                    </div>
                    <div className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest bg-white/5 px-3 py-1 rounded-full">
                      Refundable
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Seat Selection Sidebar */}
        <div id="seat-selection" className="lg:col-span-4 h-fit sticky top-24">
          <Card className="glass border-white/5 overflow-hidden rounded-[2rem]">
            {!selectedSchedule ? (
              <div className="p-12 text-center flex flex-col items-center gap-6">
                <div className="w-20 h-20 rounded-[2rem] bg-white/5 flex items-center justify-center text-muted-foreground rotate-12">
                  <Ticket className="h-10 w-10" />
                </div>
                <div className="space-y-2">
                  <h3 className="font-black text-xl tracking-tight">Select a Trip</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">Please select a luxury trip to view the seat configuration and pick your preferred position.</p>
                </div>
              </div>
            ) : (
              <div className="p-8 space-y-8 animate-in slide-in-from-right-4 duration-500">
                <div className="flex items-center justify-between">
                  <h3 className="text-2xl font-black tracking-tighter">Seat Selection</h3>
                  <div className="p-3 rounded-2xl bg-primary/10 text-primary">
                    <Bus className="h-6 w-6" />
                  </div>
                </div>

                <div className="scale-95 origin-center">
                  <SeatMap seats={mapSeats()} />
                </div>

                <div className="space-y-6 pt-8 border-t border-white/5">
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Passengers</span>
                    <span className="text-sm font-black">{selectedSeats.length} / {searchCriteria.passengers}</span>
                  </div>
                  <div className="flex justify-between items-end">
                    <div>
                      <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-1 block">Total Payable</span>
                      <span className="text-3xl font-black text-primary">KES {(selectedSchedule.price * selectedSeats.length).toLocaleString()}</span>
                    </div>
                    <Button 
                      className="h-14 px-8 rounded-2xl font-black uppercase tracking-widest text-xs shadow-2xl shadow-primary/20"
                      disabled={selectedSeats.length === 0}
                      onClick={handleProceedToCheckout}
                    >
                      Checkout <ChevronRight className="h-4 w-4 ml-2" />
                    </Button>
                  </div>
                </div>
              </div>
            )}
          </Card>
        </div>
      </div>

      {/* Mobile Floating Action Bar */}
      {selectedSchedule && selectedSeats.length > 0 && (
        <div className="fixed bottom-6 left-6 right-6 z-50 lg:hidden animate-in slide-in-from-bottom-20 duration-500">
          <div className="glass-card rounded-[2rem] p-6 shadow-2xl shadow-black/50 border-primary/20 flex items-center justify-between gap-4">
            <div>
              <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-1">{selectedSeats.length} Seats Selected</p>
              <p className="text-xl font-black text-primary">KES {(selectedSchedule.price * selectedSeats.length).toLocaleString()}</p>
            </div>
            <Button 
              className="h-14 px-8 rounded-2xl font-black uppercase tracking-widest text-xs shadow-xl shadow-primary/20"
              onClick={handleProceedToCheckout}
            >
              Continue <ChevronRight className="h-4 w-4 ml-2" />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
