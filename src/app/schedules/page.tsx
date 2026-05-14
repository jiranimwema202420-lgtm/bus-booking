"use client";

import { useEffect, useState } from "react";
import { dbService } from "@/services/db.service";
import { COLLECTIONS } from "@/lib/firebase/models";
import { Schedule, Route } from "@/types";
import { Clock, MapPin, Calendar, ArrowRight, Loader2, Search } from "lucide-react";
import { format } from "date-fns";
import Link from "next/link";

export default function SchedulesPage() {
  const [data, setData] = useState<{ schedule: Schedule; route?: Route }[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchSchedules = async () => {
      try {
        const [s, r] = await Promise.all([
          dbService.getAll<Schedule>(COLLECTIONS.SCHEDULES),
          dbService.getAll<Route>(COLLECTIONS.ROUTES)
        ]);
        
        const enriched = s.map(item => ({
          schedule: item,
          route: r.find(route => route.id === item.routeId)
        }));
        
        setData(enriched.sort((a, b) => a.schedule.departureTime - b.schedule.departureTime));
      } catch (e) {
        console.error(e);
      } finally {
        setIsLoading(false);
      }
    };
    fetchSchedules();
  }, []);

  if (isLoading) {
    return (
      <div className="flex h-[80vh] w-full flex-col items-center justify-center">
        <Loader2 className="h-10 w-10 animate-spin text-primary opacity-20" />
      </div>
    );
  }

  return (
    <div className="container px-6 py-24 mx-auto">
      <div className="max-w-2xl mb-16">
        <span className="text-primary font-bold tracking-widest uppercase text-sm mb-4 block">Timetable</span>
        <h1 className="text-5xl md:text-7xl font-black tracking-tighter mb-6">LIVE SCHEDULES</h1>
        <p className="text-muted-foreground text-lg">Real-time availability for our premium fleet across all luxury corridors.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {data.length === 0 ? (
          <div className="col-span-full glass-card p-20 text-center rounded-[2rem] border-dashed border-white/10">
            <Search className="h-12 w-12 mx-auto mb-4 opacity-10" />
            <p className="text-muted-foreground">No active schedules found. Please check back later.</p>
          </div>
        ) : (
          data.map((item) => (
            <div key={item.schedule.id} className="glass-card p-8 rounded-[2rem] border-white/5 hover:border-primary/30 transition-all group">
              <div className="flex justify-between items-start mb-8">
                <div className="p-3 rounded-2xl bg-primary/10 text-primary">
                  <Clock className="h-6 w-6" />
                </div>
                <div className="text-right">
                  <span className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Price from</span>
                  <p className="text-2xl font-black text-primary">KES {item.schedule.price.toLocaleString()}</p>
                </div>
              </div>

              <div className="space-y-6 mb-8">
                <div className="flex items-center gap-4">
                  <div className="flex flex-col items-center gap-1">
                    <div className="w-2.5 h-2.5 rounded-full bg-primary" />
                    <div className="w-0.5 h-8 bg-white/5" />
                    <div className="w-2.5 h-2.5 rounded-full border border-white/30" />
                  </div>
                  <div className="flex-1 space-y-4">
                    <div>
                      <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest block mb-1">Departure</span>
                      <p className="font-bold">{item.route?.origin || "Loading..."}</p>
                    </div>
                    <div>
                      <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest block mb-1">Destination</span>
                      <p className="font-bold">{item.route?.destination || "Loading..."}</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="pt-6 border-t border-white/5 flex items-center justify-between">
                <div className="space-y-1">
                  <span className="text-xs font-bold">{format(new Date(item.schedule.departureTime), "EEEE, MMM dd")}</span>
                  <p className="text-2xl font-black">{format(new Date(item.schedule.departureTime), "HH:mm")}</p>
                </div>
                <Link href="/search" className="h-12 w-12 rounded-xl glass border-white/10 flex items-center justify-center hover:bg-primary hover:text-white transition-all">
                  <ArrowRight className="h-5 w-5" />
                </Link>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
