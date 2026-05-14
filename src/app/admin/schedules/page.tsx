"use client";

import { useState, useEffect } from "react";
import { dbService } from "@/services/db.service";
import { COLLECTIONS } from "@/lib/firebase/models";
import { Schedule, Vehicle, Route } from "@/types";
import { 
  Calendar as CalendarIcon, 
  Clock, 
  Plus, 
  Trash2, 
  Bus, 
  MapPin, 
  ArrowRight, 
  Loader2, 
  Ticket,
  ChevronRight,
  Filter,
  CheckCircle2,
  AlertCircle
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { format, addMinutes } from "date-fns";

export default function ComprehensiveSchedulesPage() {
  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [routes, setRoutes] = useState<Route[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  
  const [isAdding, setIsAdding] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  // Form State
  const [formData, setFormData] = useState<Partial<Schedule>>({
    routeId: "",
    vehicleId: "",
    departureTime: Date.now(),
    arrivalTime: Date.now() + (6 * 60 * 60 * 1000), // +6 hours default
    price: 0,
    status: "scheduled",
  });

  const [dateStr, setDateStr] = useState(format(new Date(), "yyyy-MM-dd"));
  const [timeStr, setTimeStr] = useState("08:00");

  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      try {
        const [s, v, r] = await Promise.all([
          dbService.getAll<Schedule>(COLLECTIONS.SCHEDULES),
          dbService.getAll<Vehicle>(COLLECTIONS.VEHICLES),
          dbService.getAll<Route>(COLLECTIONS.ROUTES)
        ]);
        setSchedules(s.sort((a, b) => b.departureTime - a.departureTime));
        setVehicles(v.filter(v => v.status === "active"));
        setRoutes(r);
      } catch (e) {
        toast.error("Failed to load scheduling data");
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleRouteChange = (routeId: string) => {
    const route = routes.find(r => r.id === routeId);
    if (route) {
      setFormData({
        ...formData,
        routeId,
        price: route.basePrice,
        // Auto-calculate arrival if duration is known
        arrivalTime: formData.departureTime! + (route.estimatedDurationMinutes * 60 * 1000)
      });
    }
  };

  const handleDateTimeChange = (date: string, time: string) => {
    const dt = new Date(`${date}T${time}`);
    const departureTime = dt.getTime();
    
    // Update arrival time based on route duration if selected
    const route = routes.find(r => r.id === formData.routeId);
    const duration = route ? route.estimatedDurationMinutes : 360; // 6 hours default
    
    setFormData({
      ...formData,
      departureTime,
      arrivalTime: departureTime + (duration * 60 * 1000)
    });
  };

  const handleSave = async () => {
    if (!formData.routeId || !formData.vehicleId) {
      toast.error("Please select a route and vehicle");
      return;
    }

    setIsSaving(true);
    try {
      const vehicle = vehicles.find(v => v.id === formData.vehicleId);
      const payload = {
        ...formData,
        availableSeats: vehicle?.capacity || 9,
        createdAt: Date.now(),
      } as Schedule;

      await dbService.create(COLLECTIONS.SCHEDULES, payload);
      toast.success("Schedule created successfully!");
      setIsAdding(false);
      // Refresh list
      const updated = await dbService.getAll<Schedule>(COLLECTIONS.SCHEDULES);
      setSchedules(updated.sort((a, b) => b.departureTime - a.departureTime));
    } catch (e) {
      toast.error("Failed to create schedule");
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Cancel this schedule?")) return;
    try {
      await dbService.delete(COLLECTIONS.SCHEDULES, id);
      setSchedules(schedules.filter(s => s.id !== id));
      toast.success("Schedule deleted");
    } catch (e) {
      toast.error("Delete failed");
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
          <h1 className="text-3xl font-bold tracking-tighter">Trip Scheduling</h1>
          <p className="text-muted-foreground">Coordinate your fleet across your travel network.</p>
        </div>
        <Button 
          onClick={() => setIsAdding(!isAdding)}
          className={cn(
            "rounded-2xl h-12 px-6 font-bold transition-all",
            isAdding ? "bg-red-500/10 text-red-500 hover:bg-red-500/20" : "bg-primary text-primary-foreground shadow-lg shadow-primary/20"
          )}
        >
          {isAdding ? "Cancel Action" : <><Plus className="h-5 w-5 mr-2" /> New Trip</>}
        </Button>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-8">
        {/* Creation Form Overlay/Section */}
        {isAdding && (
          <Card className="glass border-primary/20 xl:col-span-12 animate-in slide-in-from-top-4 duration-500">
            <CardHeader>
              <CardTitle className="text-xl">Plan a New Journey</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <div className="space-y-2">
                  <Label className="text-[10px] font-bold uppercase text-muted-foreground">1. Select Route</Label>
                  <Select value={formData.routeId} onValueChange={handleRouteChange}>
                    <SelectTrigger className="bg-background/50 border-white/10 h-12">
                      <SelectValue placeholder="Where to?" />
                    </SelectTrigger>
                    <SelectContent className="glass-card border-white/10">
                      {routes.map(r => (
                        <SelectItem key={r.id} value={r.id}>{r.origin} → {r.destination}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label className="text-[10px] font-bold uppercase text-muted-foreground">2. Assign Vehicle</Label>
                  <Select value={formData.vehicleId} onValueChange={(v) => setFormData({...formData, vehicleId: v})}>
                    <SelectTrigger className="bg-background/50 border-white/10 h-12">
                      <SelectValue placeholder="Which bus?" />
                    </SelectTrigger>
                    <SelectContent className="glass-card border-white/10">
                      {vehicles.map(v => (
                        <SelectItem key={v.id} value={v.id}>{v.plateNumber} ({v.model})</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label className="text-[10px] font-bold uppercase text-muted-foreground">3. Departure Time</Label>
                  <div className="flex gap-2">
                    <Input 
                      type="date" 
                      className="h-12 bg-background/50 border-white/10" 
                      value={dateStr}
                      onChange={(e) => { setDateStr(e.target.value); handleDateTimeChange(e.target.value, timeStr); }}
                    />
                    <Input 
                      type="time" 
                      className="h-12 bg-background/50 border-white/10" 
                      value={timeStr}
                      onChange={(e) => { setTimeStr(e.target.value); handleDateTimeChange(dateStr, e.target.value); }}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label className="text-[10px] font-bold uppercase text-muted-foreground">4. Ticket Price</Label>
                  <div className="relative">
                    <span className="absolute left-3 top-3.5 text-muted-foreground text-sm font-bold">KES</span>
                    <Input 
                      type="number" 
                      className="h-12 bg-background/50 border-white/10 pl-12" 
                      value={formData.price}
                      onChange={(e) => setFormData({...formData, price: parseInt(e.target.value)})}
                    />
                  </div>
                </div>
              </div>

              <div className="mt-8 flex justify-end gap-4 border-t border-white/5 pt-6">
                <div className="flex-1 flex items-center gap-4 text-xs text-muted-foreground">
                  <div className="flex items-center gap-1.5">
                    <Clock className="h-3.5 w-3.5" />
                    Est. Arrival: <span className="text-foreground font-bold">{formData.arrivalTime ? format(new Date(formData.arrivalTime), "HH:mm (EEE)") : "TBD"}</span>
                  </div>
                </div>
                <Button 
                  className="h-12 px-10 rounded-2xl bg-primary text-primary-foreground font-bold shadow-lg shadow-primary/20"
                  onClick={handleSave}
                  disabled={isSaving}
                >
                  {isSaving ? <Loader2 className="h-5 w-5 animate-spin" /> : "Confirm & Schedule"}
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Schedules Grid/List */}
        <div className="xl:col-span-12">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {schedules.length === 0 ? (
              <div className="col-span-full py-20 text-center glass-card rounded-3xl border-dashed border-white/10">
                <CalendarIcon className="h-12 w-12 text-muted-foreground/20 mx-auto mb-4" />
                <h3 className="text-xl font-bold text-muted-foreground">No trips scheduled</h3>
                <p className="text-sm text-muted-foreground/60">Click 'New Trip' to start coordinating your fleet.</p>
              </div>
            ) : (
              schedules.map((s) => {
                const route = routes.find(r => r.id === s.routeId);
                const vehicle = vehicles.find(v => v.id === s.vehicleId);
                const isUpcoming = s.departureTime > Date.now();

                return (
                  <Card key={s.id} className="glass border-white/5 overflow-hidden group hover:border-primary/30 transition-all duration-500">
                    <div className="p-5 border-b border-white/5 flex justify-between items-center bg-white/5">
                      <div className="flex items-center gap-2">
                        <div className={cn(
                          "w-2 h-2 rounded-full animate-pulse",
                          s.status === "scheduled" ? "bg-blue-500" :
                          s.status === "boarding" ? "bg-yellow-500" :
                          s.status === "departed" ? "bg-green-500" : "bg-muted"
                        )} />
                        <span className="text-[10px] font-black uppercase tracking-widest">{s.status}</span>
                      </div>
                      <span className="text-xs font-bold text-primary">KES {s.price.toLocaleString()}</span>
                    </div>

                    <CardContent className="p-6">
                      <div className="flex items-center justify-between mb-6">
                        <div className="text-center flex-1">
                          <p className="text-[10px] font-bold text-muted-foreground uppercase mb-1">From</p>
                          <p className="font-bold text-lg">{route?.origin || "Unknown"}</p>
                        </div>
                        <div className="px-4 flex flex-col items-center gap-1">
                          <ArrowRight className="h-4 w-4 text-primary opacity-40" />
                        </div>
                        <div className="text-center flex-1">
                          <p className="text-[10px] font-bold text-muted-foreground uppercase mb-1">To</p>
                          <p className="font-bold text-lg">{route?.destination || "Unknown"}</p>
                        </div>
                      </div>

                      <div className="space-y-4">
                        <div className="flex items-center justify-between p-3 rounded-xl bg-white/5 border border-white/5">
                          <div className="flex items-center gap-3">
                            <CalendarIcon className="h-4 w-4 text-primary" />
                            <div>
                              <p className="text-xs font-bold">{format(new Date(s.departureTime), "MMM dd, yyyy")}</p>
                              <p className="text-[10px] text-muted-foreground uppercase">{format(new Date(s.departureTime), "HH:mm")}</p>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="text-[10px] font-bold text-muted-foreground uppercase">Vehicle</p>
                            <p className="text-xs font-bold">{vehicle?.plateNumber || "N/A"}</p>
                          </div>
                        </div>

                        <div className="flex items-center justify-between px-1">
                          <div className="flex items-center gap-2 text-[10px] font-bold text-muted-foreground uppercase">
                            <Ticket className="h-3.5 w-3.5" />
                            {s.availableSeats} Seats Left
                          </div>
                          <div className="flex gap-2">
                            <Button 
                              variant="ghost" 
                              size="icon" 
                              className="h-8 w-8 rounded-full text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                              onClick={() => handleDelete(s.id)}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
