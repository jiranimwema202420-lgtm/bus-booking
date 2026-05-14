"use client";

import { useEffect, useState } from "react";
import { useAuthStore } from "@/store/useAuthStore";
import { dbService } from "@/services/db.service";
import { Booking, Schedule, Vehicle } from "@/types";
import { Button, buttonVariants } from "@/components/ui/button";
import { Ticket, Clock, History, Settings, LogOut, Loader2, Bus, AlertCircle } from "lucide-react";
import Link from "next/link";
import { authService } from "@/services/auth.service";
import { useRouter } from "next/navigation";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { isStaff, canManageSchedules, canManageFleet, canCheckIn, canManageBookings } from "@/lib/permissions";

export default function DashboardPage() {
  const { user, isLoading: isAuthLoading } = useAuthStore();
  const router = useRouter();
  const [bookings, setBookings] = useState<(Booking & { schedule?: Schedule })[]>([]);
  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!isAuthLoading && !user) {
      router.push("/login");
      return;
    }

    if (user) {
      const fetchData = async () => {
        setIsLoading(true);
        try {
          const [allBookings, allSchedules, allVehicles] = await Promise.all([
            dbService.getAll<Booking>("bookings"),
            dbService.getAll<Schedule>("schedules"),
            dbService.getAll<Vehicle>("vehicles")
          ]);
          
          if (user.role === "customer") {
            const userBookings = allBookings
              .filter(b => b.userId === user.id)
              .sort((a, b) => b.createdAt - a.createdAt);
            setBookings(userBookings.map(b => ({
              ...b,
              schedule: allSchedules.find(s => s.id === b.scheduleId)
            })));
          } else if (user.role === "driver") {
            // Drivers see schedules assigned to them (mocked for now)
            setSchedules(allSchedules);
          } else {
            // Managers/Admins see everything
            setBookings(allBookings);
            setSchedules(allSchedules);
            setVehicles(allVehicles);
          }
        } catch (error) {
          console.error("Error fetching dashboard data:", error);
        } finally {
          setIsLoading(false);
        }
      };

      fetchData();
    }
  }, [user, isAuthLoading, router]);

  const handleSignOut = async () => {
    await authService.signOut();
    router.push("/");
  };

  if (isAuthLoading || (user && isLoading)) {
    return (
      <div className="flex h-[80vh] w-full flex-col items-center justify-center gap-4">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
        <p className="text-muted-foreground animate-pulse">Loading secure dashboard...</p>
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="container mx-auto px-4 py-12 flex gap-8 flex-col md:flex-row">
      
      {/* Sidebar */}
      <aside className="w-full md:w-72 shrink-0">
        <div className="glass-card rounded-[2.5rem] p-8 sticky top-24 border-white/5">
          <div className="flex flex-col items-center text-center gap-4 mb-8 pb-8 border-b border-white/10">
            <div className="w-20 h-20 rounded-[2rem] bg-primary/20 text-primary flex items-center justify-center font-black text-3xl uppercase rotate-3">
              {user.displayName?.substring(0, 1) || user.email.substring(0, 1)}
            </div>
            <div>
              <h3 className="font-black text-xl tracking-tighter truncate">{user.displayName || 'Traveler'}</h3>
              <div className="flex items-center justify-center gap-2 mt-1">
                <span className={cn(
                  "px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-widest",
                  user.role === "super_admin" ? "bg-red-500/10 text-red-500" :
                  user.role === "bus_manager" ? "bg-primary/10 text-primary" :
                  user.role === "driver" ? "bg-blue-500/10 text-blue-500" :
                  "bg-muted text-muted-foreground"
                )}>
                  {user.role.replace("_", " ")}
                </span>
              </div>
            </div>
          </div>

          <nav className="space-y-1">
            <Link href="/dashboard" className="flex items-center gap-3 px-4 py-3 rounded-2xl bg-primary text-primary-foreground font-bold text-sm shadow-lg shadow-primary/20">
              <Ticket className="w-5 h-5" /> {user.role === "customer" ? "My Bookings" : "Control Panel"}
            </Link>
            
            {canManageSchedules(user.role) && (
              <Link href="/admin/schedules" className="flex items-center gap-3 px-4 py-3 rounded-2xl hover:bg-white/5 text-muted-foreground hover:text-foreground transition-all font-bold text-sm">
                <Clock className="w-5 h-5" /> Manage Schedules
              </Link>
            )}

            {canManageFleet(user.role) && (
              <Link href="/admin/vehicles" className="flex items-center gap-3 px-4 py-3 rounded-2xl hover:bg-white/5 text-muted-foreground hover:text-foreground transition-all font-bold text-sm">
                <Bus className="w-5 h-5" /> Fleet Management
              </Link>
            )}

            {canManageBookings(user.role) && (
              <Link href="/admin/payments" className="flex items-center gap-3 px-4 py-3 rounded-2xl hover:bg-white/5 text-muted-foreground hover:text-foreground transition-all font-bold text-sm">
                <History className="w-5 h-5" /> Financial Audits
              </Link>
            )}

            <hr className="border-white/5 my-4 mx-2" />

            {isStaff(user.role) && (
              <Link href="/admin/settings" className="flex items-center gap-3 px-4 py-3 rounded-2xl hover:bg-white/5 text-muted-foreground hover:text-foreground transition-all font-bold text-sm">
                <Shield className="w-5 h-5 text-primary" /> System Control
              </Link>
            )}

            <Link href="/dashboard/settings" className="flex items-center gap-3 px-4 py-3 rounded-2xl hover:bg-white/5 text-muted-foreground hover:text-foreground transition-all font-bold text-sm">
              <Settings className="w-5 h-5" /> Account Settings
            </Link>
            <button 
              onClick={handleSignOut}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-2xl hover:bg-destructive/10 text-destructive transition-all font-bold text-sm mt-4"
            >
              <LogOut className="w-5 h-5" /> Terminate Session
            </button>
          </nav>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 space-y-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <h1 className="text-4xl font-black tracking-tighter mb-2">
              {user.role === "customer" ? "Travel Dashboard" : 
               user.role === "super_admin" ? "System Administration" :
               user.role === "bus_manager" ? "Fleet Operations" : "Operational Dashboard"}
            </h1>
            <p className="text-muted-foreground font-medium">
              Authenticated as <span className="text-foreground font-bold">{user.email}</span>
            </p>
          </div>
          
          {isStaff(user.role) && (
            <div className="flex gap-3">
              <Button className="rounded-2xl h-12 px-6 font-bold bg-primary/10 text-primary border border-primary/20 hover:bg-primary hover:text-primary-foreground transition-all">
                Export Data
              </Button>
              <Button className="rounded-2xl h-12 px-6 font-bold shadow-lg shadow-primary/20">
                Primary Action
              </Button>
            </div>
          )}
        </div>

        {/* Content Grids based on Role */}
        {user.role === "customer" ? (
          <section className="space-y-6">
            {bookings.length === 0 ? (
              <div className="glass-card rounded-[3rem] p-16 text-center flex flex-col items-center gap-6 border-dashed border-white/10">
                <div className="w-24 h-24 rounded-[2.5rem] bg-muted/30 flex items-center justify-center text-muted-foreground">
                  <Bus className="h-10 w-10 opacity-20" />
                </div>
                <div className="space-y-2">
                  <h3 className="text-2xl font-black tracking-tight">No Active Journeys</h3>
                  <p className="text-muted-foreground max-w-sm mx-auto font-medium">Your travel history is empty. Ready to experience the gold standard of transport?</p>
                </div>
                <Link href="/" className={cn(buttonVariants({ size: "lg", className: "rounded-2xl px-12 font-bold shadow-xl shadow-primary/20" }))}>
                  Find Your Trip
                </Link>
              </div>
            ) : (
              <div className="grid gap-6">
                {bookings.map((booking) => (
                  <div key={booking.id} className="glass-card rounded-[2.5rem] p-8 border-white/5 relative overflow-hidden group hover:border-primary/20 transition-all">
                    <div className="absolute top-0 left-0 w-2 h-full bg-primary" />
                    <div className="flex flex-col lg:flex-row justify-between gap-10">
                      <div className="space-y-6 flex-1">
                        <div className="flex items-center justify-between">
                          <span className="px-4 py-1.5 rounded-full bg-primary/10 text-primary text-[10px] font-black uppercase tracking-widest border border-primary/20">
                            Confirmed Ticket
                          </span>
                          <span className="text-xs font-mono font-bold opacity-30 tracking-tighter">REF: {booking.id.toUpperCase()}</span>
                        </div>
                        <div className="flex items-center gap-8">
                          <div className="flex-1">
                            <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-2">Destination</p>
                            <h4 className="text-2xl font-black tracking-tighter">{booking.schedule?.routeId || 'Luxe Route'}</h4>
                          </div>
                          <div className="flex-1 text-right">
                            <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-2">Departure</p>
                            <h4 className="text-2xl font-black tracking-tighter">{booking.schedule ? format(new Date(booking.schedule.departureTime), "HH:mm") : 'TBD'}</h4>
                          </div>
                        </div>
                      </div>
                      <div className="lg:w-48 flex flex-col gap-3">
                        <Button className="w-full rounded-2xl h-12 font-bold" onClick={() => window.print()}>Print Ticket</Button>
                        <Button variant="outline" className="w-full rounded-2xl h-12 font-bold border-white/5 hover:bg-white/5">Details</Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {/* Staff Stats or Action Cards */}
            <div className="glass-card rounded-[2.5rem] p-10 border-white/5 space-y-6">
              <div className="h-14 w-14 rounded-2xl bg-primary/10 text-primary flex items-center justify-center">
                <Ticket className="h-7 w-7" />
              </div>
              <div>
                <h4 className="text-3xl font-black tracking-tighter">124</h4>
                <p className="text-sm font-bold text-muted-foreground uppercase tracking-widest">Active Bookings</p>
              </div>
            </div>
            
            <div className="glass-card rounded-[2.5rem] p-10 border-white/5 space-y-6">
              <div className="h-14 w-14 rounded-2xl bg-blue-500/10 text-blue-500 flex items-center justify-center">
                <Bus className="h-7 w-7" />
              </div>
              <div>
                <h4 className="text-3xl font-black tracking-tighter">8/12</h4>
                <p className="text-sm font-bold text-muted-foreground uppercase tracking-widest">Vehicles Active</p>
              </div>
            </div>

            <div className="glass-card rounded-[2.5rem] p-10 border-white/5 space-y-6">
              <div className="h-14 w-14 rounded-2xl bg-green-500/10 text-green-500 flex items-center justify-center">
                <History className="h-7 w-7" />
              </div>
              <div>
                <h4 className="text-3xl font-black tracking-tighter">KES 420K</h4>
                <p className="text-sm font-bold text-muted-foreground uppercase tracking-widest">Today's Revenue</p>
              </div>
            </div>
          </div>
        )}
      </main>

    </div>
  );
}
