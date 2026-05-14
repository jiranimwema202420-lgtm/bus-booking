"use client";

import { useEffect, useState, use } from "react";
import { dbService } from "@/services/db.service";
import { COLLECTIONS } from "@/lib/firebase/models";
import { Schedule, Booking, Vehicle, User, Route } from "@/types";
import { 
  Loader2, 
  ArrowLeft, 
  Users, 
  Bus, 
  CheckCircle2, 
  Navigation, 
  Flag, 
  AlertTriangle, 
  Phone, 
  Mail,
  Search,
  MessageSquare,
  MoreVertical,
  Activity,
  UserCheck
} from "lucide-react";
import Link from "next/link";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { useRouter } from "next/navigation";

export default function TripManifestPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const [schedule, setSchedule] = useState<Schedule | null>(null);
  const [bookings, setBookings] = useState<(Booking & { user?: User })[]>([]);
  const [vehicle, setVehicle] = useState<Vehicle | null>(null);
  const [route, setRoute] = useState<Route | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isUpdating, setIsUpdating] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  const fetchData = async () => {
    try {
      const [scheduleData, allBookings, allUsers, allVehicles, allRoutes] = await Promise.all([
        dbService.getById<Schedule>(COLLECTIONS.SCHEDULES, id),
        dbService.getAll<Booking>(COLLECTIONS.BOOKINGS),
        dbService.getAll<User>(COLLECTIONS.USERS),
        dbService.getAll<Vehicle>(COLLECTIONS.VEHICLES),
        dbService.getAll<Route>(COLLECTIONS.ROUTES)
      ]);

      if (!scheduleData) {
        toast.error("Trip sequence not found");
        router.push("/operator");
        return;
      }

      setSchedule(scheduleData);
      setVehicle(allVehicles.find(v => v.id === scheduleData.vehicleId) || null);
      setRoute(allRoutes.find(r => r.id === scheduleData.routeId) || null);
      
      const tripBookings = allBookings
        .filter(b => b.scheduleId === id && b.status === "confirmed")
        .map(booking => ({
          ...booking,
          user: allUsers.find(u => u.id === booking.userId)
        }));
      
      setBookings(tripBookings);
    } catch (error) {
      toast.error("Failed to sync mission data");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [id]);

  const updateStatus = async (newStatus: Schedule["status"]) => {
    if (!schedule) return;
    setIsUpdating(true);
    try {
      await dbService.update(COLLECTIONS.SCHEDULES, schedule.id, { status: newStatus });
      setSchedule({ ...schedule, status: newStatus });
      toast.success(`Operational status: ${newStatus.toUpperCase()}`);
    } catch (error) {
      toast.error("Status update failed");
    } finally {
      setIsUpdating(false);
    }
  };

  const filteredBookings = bookings.filter(b => {
    const name = b.user?.displayName || "Guest";
    const email = b.user?.email || "";
    const search = searchTerm.toLowerCase();
    return name.toLowerCase().includes(search) || email.toLowerCase().includes(search) || b.seatIds.some(s => s.includes(search));
  });

  if (isLoading) {
    return (
      <div className="flex h-[80vh] w-full flex-col items-center justify-center gap-6">
        <div className="relative">
          <Loader2 className="h-16 w-16 animate-spin text-primary opacity-20" />
          <Navigation className="h-8 w-8 text-primary absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 animate-pulse" />
        </div>
        <p className="text-xl font-black tracking-tighter uppercase">Synchronizing Manifest...</p>
      </div>
    );
  }

  if (!schedule) return null;

  const totalPassengers = bookings.reduce((sum, b) => sum + b.seatIds.length, 0);

  return (
    <div className="p-8 space-y-8 animate-in fade-in duration-700">
      
      {/* Top Header */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6">
        <div className="flex items-center gap-6">
          <Link href="/operator" className="h-14 w-14 rounded-2xl glass border-white/10 flex items-center justify-center hover:scale-105 transition-all text-muted-foreground hover:text-primary">
            <ArrowLeft className="h-6 w-6" />
          </Link>
          <div>
            <div className="flex items-center gap-3 mb-1">
              <span className="text-[10px] font-black uppercase tracking-widest text-primary">Mission Active</span>
              <div className="h-1.5 w-1.5 rounded-full bg-primary animate-pulse" />
              <span className="text-xs font-mono text-muted-foreground">ID: {schedule.id.substring(0,10).toUpperCase()}</span>
            </div>
            <h1 className="text-4xl font-black tracking-tighter">
              {route ? `${route.origin} → ${route.destination}` : "Service Manifest"}
            </h1>
          </div>
        </div>
        
        <div className="flex gap-4 w-full lg:w-auto">
          <div className="flex-1 lg:w-72 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input 
              placeholder="Search passengers or seats..." 
              className="pl-10 h-12 bg-white/5 border-white/10 rounded-2xl"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-8">
        
        {/* Left: Passenger Management */}
        <div className="xl:col-span-8 space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold flex items-center gap-2">
              <Users className="h-5 w-5 text-primary" />
              Confirmed Passengers
              <span className="ml-2 px-2 py-0.5 rounded-lg bg-primary/10 text-primary text-[10px] font-black">{totalPassengers}</span>
            </h2>
          </div>

          <div className="grid gap-4">
            {filteredBookings.length === 0 ? (
              <div className="glass-card p-20 text-center rounded-3xl border-dashed border-white/10 opacity-50">
                <Users className="h-12 w-12 mx-auto mb-4 text-muted-foreground/30" />
                <p className="font-bold">No passengers found</p>
              </div>
            ) : (
              filteredBookings.map((b) => (
                <div key={b.id} className="glass border-white/5 rounded-3xl p-6 group transition-all hover:border-primary/30 relative overflow-hidden">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
                    <div className="flex items-center gap-5">
                      <div className="w-14 h-14 rounded-2xl bg-white/5 flex items-center justify-center font-black text-xl text-primary border border-white/5 group-hover:scale-105 transition-transform">
                        {b.user?.displayName?.[0] || "P"}
                      </div>
                      <div>
                        <p className="text-xl font-black tracking-tight">{b.user?.displayName || "Guest Traveler"}</p>
                        <div className="flex items-center gap-4 mt-1">
                          <span className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                            <Mail className="h-3 w-3 text-primary" /> {b.user?.email}
                          </span>
                          {b.user?.phoneNumber && (
                            <span className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                              <Phone className="h-3 w-3 text-primary" /> {b.user?.phoneNumber}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-8 justify-between md:justify-end border-t md:border-t-0 border-white/5 pt-4 md:pt-0">
                      <div className="text-center">
                        <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-1 block">Seat(s)</span>
                        <div className="flex gap-1.5">
                          {b.seatIds.map(s => (
                            <span key={s} className="px-3 py-1 rounded-lg bg-primary/10 text-primary font-black text-sm border border-primary/20">
                              {s}
                            </span>
                          ))}
                        </div>
                      </div>
                      
                      <div className="flex gap-2">
                        <Button variant="outline" size="icon" className="rounded-xl border-white/10 hover:bg-primary/10 hover:text-primary transition-colors">
                          <MessageSquare className="h-4 w-4" />
                        </Button>
                        <Button variant="outline" size="icon" className="rounded-xl border-white/10 hover:bg-green-500/10 hover:text-green-500">
                          <UserCheck className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Right: Mission Control Panel */}
        <div className="xl:col-span-4 space-y-8">
          
          {/* Trip Summary Card */}
          <Card className="glass border-white/5 rounded-[2rem] overflow-hidden">
            <div className="p-8 border-b border-white/5 flex items-center justify-between">
              <h3 className="text-xl font-black tracking-tighter">Mission Status</h3>
              <div className={cn(
                "px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest flex items-center gap-2",
                schedule.status === "completed" ? "bg-green-500/10 text-green-500" : "bg-primary/10 text-primary"
              )}>
                <div className={cn("w-1.5 h-1.5 rounded-full", schedule.status === "completed" ? "bg-green-500" : "bg-primary animate-pulse")} />
                {schedule.status}
              </div>
            </div>
            
            <CardContent className="p-8 space-y-8">
              <div className="grid grid-cols-2 gap-8">
                <div className="space-y-1">
                  <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Vehicle</span>
                  <p className="text-lg font-black">{vehicle?.plateNumber || "---"}</p>
                  <p className="text-[10px] text-muted-foreground font-bold uppercase">{vehicle?.model}</p>
                </div>
                <div className="space-y-1 text-right">
                  <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Capacity</span>
                  <p className="text-lg font-black">{totalPassengers} / 9</p>
                  <p className="text-[10px] text-muted-foreground font-bold uppercase">Reserved</p>
                </div>
              </div>

              <div className="space-y-4 pt-8 border-t border-white/5">
                <div className="flex flex-col gap-4">
                  <Button 
                    className="h-14 rounded-2xl font-black uppercase tracking-widest text-xs shadow-xl shadow-primary/20"
                    disabled={isUpdating || schedule.status !== "scheduled"}
                    onClick={() => updateStatus("boarding")}
                  >
                    <Users className="h-4 w-4 mr-2" /> Start Boarding
                  </Button>
                  
                  <Button 
                    className="h-14 rounded-2xl font-black uppercase tracking-widest text-xs shadow-xl shadow-blue-500/20 bg-blue-600 hover:bg-blue-700 text-white"
                    disabled={isUpdating || schedule.status !== "boarding"}
                    onClick={() => updateStatus("departed")}
                  >
                    <Navigation className="h-4 w-4 mr-2" /> Mark Departed
                  </Button>

                  <Button 
                    className="h-14 rounded-2xl font-black uppercase tracking-widest text-xs shadow-xl shadow-green-500/20 bg-green-600 hover:bg-green-700 text-white"
                    disabled={isUpdating || schedule.status !== "departed"}
                    onClick={() => updateStatus("completed")}
                  >
                    <Flag className="h-4 w-4 mr-2" /> Mission Complete
                  </Button>
                </div>

                <div className="pt-8 border-t border-white/5">
                  <Button 
                    variant="ghost"
                    className="w-full h-12 rounded-xl text-muted-foreground hover:text-red-500 hover:bg-red-500/10 font-bold uppercase tracking-widest text-[10px]"
                    disabled={isUpdating || schedule.status === "completed"}
                    onClick={() => {
                      if (confirm("URGENT: Are you sure you want to ABORT this mission? All passengers will be alerted.")) {
                        updateStatus("cancelled");
                      }
                    }}
                  >
                    <AlertTriangle className="h-4 w-4 mr-2" /> Abort Mission
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Quick Stats Panel */}
          <div className="glass border-white/5 rounded-[2rem] p-8 space-y-6">
            <h4 className="text-sm font-black uppercase tracking-widest flex items-center gap-2">
              <Activity className="h-4 w-4 text-primary" /> Trip Pulse
            </h4>
            <div className="space-y-4">
              <div className="flex justify-between items-center text-xs font-bold">
                <span className="text-muted-foreground">Load Factor</span>
                <span>{Math.round((totalPassengers / 9) * 100)}%</span>
              </div>
              <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-primary transition-all duration-1000" 
                  style={{ width: `${(totalPassengers / 9) * 100}%` }} 
                />
              </div>
              <p className="text-[10px] text-muted-foreground leading-relaxed italic">
                Manifest is live. Any new bookings will appear instantly.
              </p>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
