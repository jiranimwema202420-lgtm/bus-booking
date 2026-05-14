"use client";

import { useEffect, useState } from "react";
import { dbService } from "@/services/db.service";
import { COLLECTIONS } from "@/lib/firebase/models";
import { Schedule, Booking, Vehicle, Route } from "@/types";
import { useAuthStore } from "@/store/useAuthStore";
import { 
  Loader2, 
  Calendar, 
  MapPin, 
  Users, 
  Clock, 
  ChevronRight, 
  Bus, 
  ClipboardList, 
  Activity, 
  TrendingUp, 
  CheckCircle2,
  Navigation,
  ArrowRight
} from "lucide-react";
import Link from "next/link";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { buttonVariants } from "@/components/ui/button";
import { toast } from "sonner";

export default function OperatorDashboard() {
  const { user } = useAuthStore();
  const [trips, setTrips] = useState<(Schedule & { bookingCount: number; vehicle?: Vehicle; route?: Route })[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      try {
        const [allSchedules, allBookings, allVehicles, allRoutes] = await Promise.all([
          dbService.getAll<Schedule>(COLLECTIONS.SCHEDULES),
          dbService.getAll<Booking>(COLLECTIONS.BOOKINGS),
          dbService.getAll<Vehicle>(COLLECTIONS.VEHICLES),
          dbService.getAll<Route>(COLLECTIONS.ROUTES)
        ]);

        const tripsWithData = allSchedules
          .filter(s => s.status !== "completed" && s.status !== "cancelled")
          .sort((a, b) => a.departureTime - b.departureTime)
          .map(schedule => {
            const scheduleBookings = allBookings.filter(b => b.scheduleId === schedule.id && b.status === "confirmed");
            const totalPassengers = scheduleBookings.reduce((sum, b) => sum + b.seatIds.length, 0);
            
            return {
              ...schedule,
              bookingCount: totalPassengers,
              vehicle: allVehicles.find(v => v.id === schedule.vehicleId),
              route: allRoutes.find(r => r.id === schedule.routeId)
            };
          });

        setTrips(tripsWithData);
      } catch (error) {
        toast.error("Failed to sync fleet schedule");
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, []);

  const activeTrip = trips.find(t => t.status === "boarding" || t.status === "departed");
  const upcomingTrips = trips.filter(t => t.id !== activeTrip?.id);

  if (isLoading) {
    return (
      <div className="flex h-[80vh] w-full flex-col items-center justify-center gap-6">
        <div className="relative">
          <Loader2 className="h-16 w-16 animate-spin text-primary opacity-20" />
          <Bus className="h-8 w-8 text-primary absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 animate-bounce" />
        </div>
        <p className="text-xl font-black tracking-tighter uppercase">Initializing Operator Terminal...</p>
      </div>
    );
  }

  return (
    <div className="p-8 space-y-12 animate-in fade-in duration-700">
      
      {/* Header & Stats */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-end gap-8">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <span className="text-[10px] font-black uppercase tracking-widest text-primary">Terminal Active</span>
            <div className="h-1.5 w-1.5 rounded-full bg-primary animate-pulse" />
          </div>
          <h1 className="text-5xl font-black tracking-tighter">Fleet Dispatch</h1>
          <p className="text-muted-foreground font-medium mt-1">Operational command for {user?.displayName}.</p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 w-full lg:w-auto">
          {[
            { label: "Trips Today", value: trips.length, icon: ClipboardList, color: "text-primary" },
            { label: "Passengers", value: trips.reduce((sum, t) => sum + t.bookingCount, 0), icon: Users, color: "text-blue-500" },
            { label: "Completion", value: "98%", icon: TrendingUp, color: "text-green-500" },
            { label: "Status", value: "Ready", icon: Activity, color: "text-purple-500" },
          ].map((stat, i) => (
            <div key={i} className="glass border-white/5 p-4 rounded-2xl flex flex-col gap-1 min-w-[120px]">
              <stat.icon className={cn("h-4 w-4 mb-2", stat.color)} />
              <span className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">{stat.label}</span>
              <span className="text-xl font-black">{stat.value}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Active Mission Highlight */}
      {activeTrip && (
        <section className="space-y-6">
          <div className="flex items-center gap-3">
            <div className="h-2 w-2 rounded-full bg-red-500 animate-pulse" />
            <h2 className="text-xs font-black uppercase tracking-[0.2em] text-red-500">Live Mission</h2>
          </div>
          
          <Link 
            href={`/operator/trips/${activeTrip.id}`}
            className="block glass border-primary/30 bg-primary/5 rounded-[2.5rem] p-8 md:p-12 transition-all hover:scale-[1.01] relative overflow-hidden group"
          >
            <div className="absolute top-0 right-0 p-12 opacity-5 rotate-12 group-hover:rotate-0 transition-transform">
              <Navigation className="h-40 w-40" />
            </div>
            
            <div className="relative z-10 flex flex-col md:flex-row justify-between items-center gap-12">
              <div className="flex-1 flex items-center gap-10">
                <div className="text-center">
                  <span className="text-5xl font-black tracking-tighter">{format(new Date(activeTrip.departureTime), "HH:mm")}</span>
                  <p className="text-[10px] font-black uppercase tracking-widest text-primary mt-2">Departure</p>
                </div>
                <div className="flex-1 flex flex-col items-center gap-2">
                  <div className="flex items-center gap-4 text-2xl font-black">
                    {activeTrip.route?.origin} 
                    <ArrowRight className="h-6 w-6 text-primary" />
                    {activeTrip.route?.destination}
                  </div>
                  <div className="px-4 py-1 rounded-full bg-primary/10 text-primary text-[10px] font-black uppercase tracking-widest">
                    {activeTrip.status}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-10 border-l border-white/10 pl-10">
                <div className="text-center">
                  <span className="text-4xl font-black text-primary">{activeTrip.bookingCount}</span>
                  <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mt-2">Manifested</p>
                </div>
                <div className="h-16 w-16 rounded-3xl bg-primary flex items-center justify-center text-primary-foreground shadow-2xl shadow-primary/30 group-hover:translate-x-2 transition-transform">
                  <ChevronRight className="h-8 w-8" />
                </div>
              </div>
            </div>
          </Link>
        </section>
      )}

      {/* Upcoming Schedule */}
      <section className="space-y-6">
        <h2 className="text-xl font-bold flex items-center gap-3">
          <Calendar className="h-5 w-5 text-primary" />
          Flight Schedule
        </h2>

        <div className="grid gap-6">
          {upcomingTrips.length === 0 && !activeTrip ? (
            <div className="glass-card p-20 text-center rounded-3xl border-dashed border-white/10 opacity-30">
              <ClipboardList className="h-12 w-12 mx-auto mb-4" />
              <p className="font-bold">No missions assigned for this terminal.</p>
            </div>
          ) : (
            upcomingTrips.map((trip) => (
              <div 
                key={trip.id}
                className="glass border-white/5 rounded-3xl p-0 overflow-hidden group hover:border-primary/20 transition-all"
              >
                <div className="flex flex-col lg:flex-row">
                  <div className="bg-white/5 p-8 flex flex-col items-center justify-center lg:w-48 lg:border-r border-white/5">
                    <span className="text-3xl font-black">{format(new Date(trip.departureTime), "HH:mm")}</span>
                    <span className="text-[10px] font-black text-muted-foreground uppercase tracking-widest mt-1">{format(new Date(trip.departureTime), "EEE")}</span>
                  </div>
                  
                  <div className="p-8 flex-1 flex flex-col md:flex-row md:items-center justify-between gap-8">
                    <div className="space-y-4">
                      <div className="flex items-center gap-3">
                        <div className={cn(
                          "px-3 py-0.5 rounded-full text-[10px] font-black uppercase tracking-widest border",
                          trip.status === "scheduled" ? "bg-blue-500/10 text-blue-500 border-blue-500/20" : "bg-primary/10 text-primary border-primary/20"
                        )}>
                          {trip.status}
                        </div>
                        <span className="text-[10px] text-muted-foreground font-mono font-bold">LX-{trip.id.substring(0,8).toUpperCase()}</span>
                      </div>
                      
                      <div className="flex items-center gap-6">
                        <div className="flex flex-col">
                          <span className="text-[10px] text-muted-foreground uppercase font-black tracking-widest">Route</span>
                          <span className="text-xl font-black">{trip.route?.origin} → {trip.route?.destination}</span>
                        </div>
                        <div className="h-10 w-px bg-white/5" />
                        <div className="flex flex-col">
                          <span className="text-[10px] text-muted-foreground uppercase font-black tracking-widest">Bus</span>
                          <span className="font-bold text-sm">{trip.vehicle?.plateNumber}</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-10">
                      <div className="text-center">
                        <span className="text-2xl font-black">{trip.bookingCount} / 9</span>
                        <p className="text-[10px] text-muted-foreground font-black uppercase tracking-widest mt-1">Load</p>
                      </div>
                      
                      <Link 
                        href={`/operator/trips/${trip.id}`}
                        className={cn(buttonVariants({ variant: "outline" }), "h-12 px-6 rounded-xl font-black uppercase tracking-widest text-[10px] border-white/10 hover:bg-white/5")}
                      >
                        Open Manifest
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
}
