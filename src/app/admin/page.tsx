"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button, buttonVariants } from "@/components/ui/button";
import { 
  Bus, 
  Calendar as CalendarIcon, 
  Users, 
  CreditCard, 
  ArrowUpRight, 
  Loader2, 
  Database,
  TrendingUp,
  Map,
  Ticket,
  ChevronRight,
  Activity,
  Zap
} from "lucide-react";
import Link from "next/link";
import { dbService } from "@/services/db.service";
import { COLLECTIONS } from "@/lib/firebase/models";
import { Booking, Schedule, Vehicle, Route } from "@/types";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

export default function AdminDashboardPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [routes, setRoutes] = useState<Route[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSeeding, setIsSeeding] = useState(false);

  const fetchData = async () => {
    try {
      setIsLoading(true);
      const [b, s, v, r] = await Promise.all([
        dbService.getAll<Booking>(COLLECTIONS.BOOKINGS),
        dbService.getAll<Schedule>(COLLECTIONS.SCHEDULES),
        dbService.getAll<Vehicle>(COLLECTIONS.VEHICLES),
        dbService.getAll<Route>(COLLECTIONS.ROUTES)
      ]);
      
      setBookings(b.sort((a, b) => b.createdAt - a.createdAt));
      setSchedules(s);
      setVehicles(v);
      setRoutes(r);
    } catch (error) {
      toast.error("Failed to sync dashboard data");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const totalRevenue = bookings
    .filter(b => b.status === "confirmed" || b.paymentStatus === "paid")
    .reduce((sum, b) => sum + b.totalAmount, 0);

  const occupancyRate = schedules.length > 0 
    ? Math.round((schedules.reduce((sum, s) => sum + (9 - s.availableSeats), 0) / (schedules.length * 9)) * 100)
    : 0;

  const handleSeedData = async () => {
    setIsSeeding(true);
    try {
      // 1. Create a Default Route if none exist
      let routeId = routes[0]?.id;
      if (!routeId) {
        routeId = await dbService.create(COLLECTIONS.ROUTES, {
          origin: "Nairobi",
          destination: "Mombasa",
          distance: 480,
          estimatedDurationMinutes: 480,
          basePrice: 3500,
          stops: ["Voi", "Mtito Andei"]
        });
      }

      // 2. Create a Vehicle
      const vehicleId = await dbService.create(COLLECTIONS.VEHICLES, {
        plateNumber: `KDD ${Math.floor(100 + Math.random() * 900)}X`,
        operatorId: "internal",
        capacity: 9,
        model: "Mercedes Sprinter VIP",
        status: "active",
        features: ["AC", "WiFi", "VIP"]
      });

      // 3. Create a Schedule for today
      const now = Date.now();
      const scheduleId = await dbService.create(COLLECTIONS.SCHEDULES, {
        routeId,
        vehicleId,
        departureTime: now + 7200000, // +2 hours
        arrivalTime: now + 36000000, // +10 hours
        status: "scheduled",
        price: 3500,
        availableSeats: 7
      });

      // 4. Create a Dummy Booking
      await dbService.create(COLLECTIONS.BOOKINGS, {
        userId: "demo_user",
        scheduleId,
        seatIds: ["1A", "1B"],
        totalAmount: 7000,
        status: "confirmed",
        paymentStatus: "paid",
        createdAt: now
      });

      await fetchData();
      toast.success("Operational data seeded successfully!");
    } catch (error) {
      toast.error("Seeding failed");
    } finally {
      setIsSeeding(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex h-[80vh] w-full items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="p-8 space-y-8 animate-in fade-in duration-700">
      
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-4xl font-black tracking-tighter">Command Center</h1>
          <p className="text-muted-foreground font-medium">Overview of your luxury transport operations.</p>
        </div>
        <div className="flex gap-4">
          <Button 
            variant="outline" 
            onClick={handleSeedData} 
            disabled={isSeeding}
            className="rounded-2xl border-white/10 bg-white/5 hover:bg-white/10 h-12 px-6"
          >
            {isSeeding ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Database className="mr-2 h-4 w-4" />}
            Seed Mock Data
          </Button>
          <Link href="/admin/schedules" className={cn(buttonVariants(), "rounded-2xl h-12 px-8 font-bold shadow-lg shadow-primary/20")}>
            <Zap className="h-4 w-4 mr-2" /> Launch New Trip
          </Link>
        </div>
      </div>

      {/* Hero Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { label: "Gross Revenue", value: `KES ${totalRevenue.toLocaleString()}`, icon: CreditCard, color: "text-primary" },
          { label: "Active Fleet", value: `${vehicles.filter(v => v.status === "active").length} / ${vehicles.length}`, icon: Bus, color: "text-blue-500" },
          { label: "Total Bookings", value: bookings.length, icon: Ticket, color: "text-purple-500" },
          { label: "Fleet Occupancy", value: `${occupancyRate}%`, icon: Activity, color: "text-green-500" },
        ].map((stat, i) => (
          <Card key={i} className="glass border-white/5 overflow-hidden group">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className={cn("p-2 rounded-xl bg-white/5", stat.color)}>
                  <stat.icon className="h-5 w-5" />
                </div>
                <div className="flex items-center text-[10px] font-black text-green-500 uppercase tracking-widest">
                  Live <span className="flex h-1.5 w-1.5 rounded-full bg-green-500 ml-1 animate-pulse" />
                </div>
              </div>
              <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-1">{stat.label}</p>
              <h3 className="text-2xl font-black">{stat.value}</h3>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
        
        {/* Recent Activity & Route Performance */}
        <div className="xl:col-span-2 space-y-8">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold flex items-center gap-2">
              <Activity className="h-5 w-5 text-primary" /> Live Reservations
            </h2>
            <Link href="/admin/bookings" className="text-xs font-bold text-primary flex items-center hover:underline">
              See All <ChevronRight className="h-3 w-3 ml-1" />
            </Link>
          </div>
          
          <div className="glass-card rounded-3xl overflow-hidden border border-white/5">
            <Table>
              <TableHeader className="bg-white/5">
                <TableRow className="border-white/10 hover:bg-transparent">
                  <TableHead className="font-bold">Reference</TableHead>
                  <TableHead className="font-bold">Seats</TableHead>
                  <TableHead className="font-bold">Amount</TableHead>
                  <TableHead className="font-bold">Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {bookings.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={4} className="text-center py-16 text-muted-foreground">
                      <div className="flex flex-col items-center gap-2 opacity-30">
                        <Database className="h-10 w-10" />
                        <p className="font-bold">Waiting for passenger data...</p>
                      </div>
                    </TableCell>
                  </TableRow>
                ) : (
                  bookings.slice(0, 6).map((b) => (
                    <TableRow key={b.id} className="border-white/5 hover:bg-white/5 transition-colors">
                      <TableCell className="font-mono text-[10px] font-bold text-primary">
                        #{b.id.substring(0,8).toUpperCase()}
                      </TableCell>
                      <TableCell className="font-bold text-xs">{b.seatIds.join(", ")}</TableCell>
                      <TableCell className="font-black text-xs">KES {b.totalAmount.toLocaleString()}</TableCell>
                      <TableCell>
                        <span className={cn(
                          "px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-tighter",
                          b.status === "confirmed" ? "bg-green-500/10 text-green-500" : "bg-yellow-500/10 text-yellow-500"
                        )}>
                          {b.status}
                        </span>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>

          <div className="pt-4">
            <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-primary" /> Route Performance
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {routes.slice(0, 4).map((route) => {
                const routeBookings = bookings.filter(b => {
                  const s = schedules.find(sched => sched.id === b.scheduleId);
                  return s?.routeId === route.id;
                });
                const bookingCount = routeBookings.length;
                
                return (
                  <div key={route.id} className="glass p-5 rounded-2xl border-white/5 flex flex-col gap-4">
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="font-black text-sm">{route.origin} → {route.destination}</p>
                        <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-widest">{bookingCount} Reservations</p>
                      </div>
                      <div className="px-2 py-1 rounded bg-primary/10 text-primary text-[10px] font-black">
                        BEST SELLER
                      </div>
                    </div>
                    <div className="space-y-1.5">
                      <div className="flex justify-between text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                        <span>Occupancy Health</span>
                        <span>{Math.min(100, (bookingCount * 12))}%</span>
                      </div>
                      <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-primary rounded-full transition-all duration-1000" 
                          style={{ width: `${Math.min(100, (bookingCount * 12))}%` }}
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* System Health / Quick Tools */}
        <div className="space-y-8">
          <div>
            <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
              <Zap className="h-5 w-5 text-primary" /> Active Network
            </h2>
            <div className="grid grid-cols-1 gap-4">
              <Link href="/admin/routes" className="group glass border-white/5 hover:border-primary/50 rounded-2xl p-4 flex items-center justify-between transition-all">
                <div className="flex items-center gap-4">
                  <div className="p-3 rounded-xl bg-blue-500/10 text-blue-500">
                    <Map className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="font-bold text-sm">Routes</p>
                    <p className="text-[10px] text-muted-foreground uppercase">{routes.length} Active</p>
                  </div>
                </div>
                <ChevronRight className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-colors" />
              </Link>

              <Link href="/admin/destinations" className="group glass border-white/5 hover:border-primary/50 rounded-2xl p-4 flex items-center justify-between transition-all">
                <div className="flex items-center gap-4">
                  <div className="p-3 rounded-xl bg-purple-500/10 text-purple-500">
                    <TrendingUp className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="font-bold text-sm">Destinations</p>
                    <p className="text-[10px] text-muted-foreground uppercase">{routes.length} Indexed</p>
                  </div>
                </div>
                <ChevronRight className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-colors" />
              </Link>
            </div>
          </div>

          <Card className="glass border-white/5 bg-primary/5">
            <CardContent className="p-6">
              <h3 className="font-bold mb-2 flex items-center gap-2">
                <Activity className="h-4 w-4 text-primary" /> System Pulse
              </h3>
              <p className="text-xs text-muted-foreground mb-6">Database synchronization is active. All operational metrics are real-time.</p>
              <div className="space-y-3">
                <div className="flex justify-between text-[10px] font-bold uppercase tracking-widest">
                  <span className="text-muted-foreground">Server Load</span>
                  <span className="text-primary">Optimized</span>
                </div>
                <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                  <div className="h-full bg-primary w-[35%] rounded-full shadow-[0_0_10px_rgba(255,215,0,0.5)]" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

      </div>
    </div>
  );
}
