"use client";

import { useState, useEffect } from "react";
import { dbService } from "@/services/db.service";
import { COLLECTIONS } from "@/lib/firebase/models";
import { Booking, Schedule, User, Route } from "@/types";
import { 
  Ticket, 
  Search, 
  Filter, 
  MoreHorizontal, 
  CheckCircle, 
  XCircle, 
  Clock, 
  User as UserIcon, 
  MapPin, 
  ArrowRight,
  Loader2,
  Calendar,
  CreditCard,
  Mail,
  Phone
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuLabel, 
  DropdownMenuSeparator, 
  DropdownMenuTrigger 
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { format } from "date-fns";
import { orderBy, QueryDocumentSnapshot, DocumentData } from "firebase/firestore";

export default function AdminBookingsPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [routes, setRoutes] = useState<Route[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState<Booking["status"] | "all">("all");
  const [lastDoc, setLastDoc] = useState<QueryDocumentSnapshot<DocumentData> | null>(null);
  const [hasMore, setHasMore] = useState(true);

  const fetchData = async (isLoadMore = false) => {
    if (isLoadMore) setIsLoadingMore(true);
    else setIsLoading(true);

    try {
      const [s, u, r] = await Promise.all([
        dbService.getAll<Schedule>(COLLECTIONS.SCHEDULES),
        dbService.getAll<User>(COLLECTIONS.USERS),
        dbService.getAll<Route>(COLLECTIONS.ROUTES)
      ]);

      const { data, lastDoc: newLastDoc } = await dbService.getPaginated<Booking>(
        COLLECTIONS.BOOKINGS,
        20,
        isLoadMore ? lastDoc! : undefined,
        [orderBy("createdAt", "desc")]
      );

      if (isLoadMore) {
        setBookings(prev => [...prev, ...data]);
      } else {
        setBookings(data);
      }

      setLastDoc(newLastDoc);
      setHasMore(data.length === 20);
      setSchedules(s);
      setUsers(u);
      setRoutes(r);
    } catch (e) {
      toast.error("Failed to load bookings");
    } finally {
      setIsLoading(false);
      setIsLoadingMore(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleUpdateStatus = async (id: string, status: Booking["status"], paymentStatus?: Booking["paymentStatus"]) => {
    try {
      const updateData: Partial<Booking> = { status };
      if (paymentStatus) updateData.paymentStatus = paymentStatus;
      
      await dbService.update(COLLECTIONS.BOOKINGS, id, updateData);
      setBookings(bookings.map(b => b.id === id ? { ...b, ...updateData } : b));
      toast.success(`Booking ${status} successfully`);
    } catch (e) {
      toast.error("Update failed");
    }
  };

  const filteredBookings = bookings.filter(b => {
    const user = users.find(u => u.id === b.userId);
    const searchStr = `${b.id} ${user?.email} ${user?.displayName}`.toLowerCase();
    const matchesSearch = searchStr.includes(searchTerm.toLowerCase());
    const matchesStatus = filterStatus === "all" || b.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  if (isLoading) {
    return (
      <div className="flex h-[80vh] w-full flex-col items-center justify-center gap-6">
        <Loader2 className="h-10 w-10 animate-spin text-primary opacity-20" />
        <p className="text-xl font-black tracking-tighter uppercase">Syncing Reservations...</p>
      </div>
    );
  }

  const stats = {
    all: bookings.length,
    pending: bookings.filter(b => b.status === "pending").length,
    confirmed: bookings.filter(b => b.status === "confirmed").length,
    cancelled: bookings.filter(b => b.status === "cancelled").length,
  };

  return (
    <div className="p-8 space-y-10 animate-in fade-in duration-700">
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-end gap-8">
        <div>
          <h1 className="text-5xl font-black tracking-tighter">Reservations</h1>
          <p className="text-muted-foreground font-medium mt-1">Manage passenger bookings and trip assignments.</p>
        </div>
        
        <div className="flex flex-col sm:flex-row gap-4 w-full lg:w-auto">
          <div className="relative flex-1 sm:w-80">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
            <Input 
              placeholder="Search by ID or Email..." 
              className="pl-12 h-14 bg-white/5 border-white/10 rounded-2xl focus:border-primary/50 text-lg font-bold"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <Button variant="outline" className="h-14 px-6 rounded-2xl border-white/10 glass font-black uppercase tracking-widest text-[10px]">
            <Filter className="h-4 w-4 mr-2" /> Filter
          </Button>
        </div>
      </div>

      {/* Status Tabs */}
      <div className="flex flex-wrap gap-2 p-1.5 glass border-white/5 rounded-2xl w-fit">
        {(["all", "pending", "confirmed", "cancelled"] as const).map((status) => (
          <button
            key={status}
            onClick={() => setFilterStatus(status)}
            className={cn(
              "px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all flex items-center gap-2",
              filterStatus === status 
                ? "bg-primary text-primary-foreground shadow-lg shadow-primary/20" 
                : "text-muted-foreground hover:text-foreground hover:bg-white/5"
            )}
          >
            {status}
            <span className={cn(
              "px-1.5 py-0.5 rounded-md text-[8px]",
              filterStatus === status ? "bg-white/20" : "bg-white/5"
            )}>
              {stats[status]}
            </span>
          </button>
        ))}
      </div>

      <div className="glass-card rounded-3xl overflow-hidden border border-white/5">
        <Table>
          <TableHeader className="bg-white/5">
            <TableRow className="border-white/10 hover:bg-transparent">
              <TableHead className="w-[150px] font-bold">Booking ID</TableHead>
              <TableHead className="font-bold">Passenger</TableHead>
              <TableHead className="font-bold">Trip Details</TableHead>
              <TableHead className="font-bold">Seats</TableHead>
              <TableHead className="font-bold">Payment</TableHead>
              <TableHead className="font-bold">Status</TableHead>
              <TableHead className="text-right font-bold">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredBookings.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="text-center py-20 text-muted-foreground">
                  <Ticket className="h-12 w-12 mx-auto mb-4 opacity-10" />
                  No matching bookings found.
                </TableCell>
              </TableRow>
            ) : (
              filteredBookings.map((b) => {
                const user = users.find(u => u.id === b.userId);
                const schedule = schedules.find(s => s.id === b.scheduleId);
                const route = routes.find(r => r.id === schedule?.routeId);

                return (
                  <TableRow key={b.id} className="border-white/5 hover:bg-white/5 transition-colors group">
                    <TableCell className="font-mono text-xs text-primary font-bold">
                      #{b.id.substring(0, 8).toUpperCase()}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                          <UserIcon className="h-4 w-4" />
                        </div>
                        <div>
                          <p className="font-bold text-sm">{user?.displayName || "Guest"}</p>
                          <p className="text-[10px] text-muted-foreground flex items-center gap-1">
                            <Mail className="h-2.5 w-2.5" /> {user?.email}
                          </p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-bold text-xs">{route?.origin || "---"}</span>
                        <ArrowRight className="h-3 w-3 opacity-30" />
                        <span className="font-bold text-xs">{route?.destination || "---"}</span>
                      </div>
                      <div className="text-[10px] text-muted-foreground flex items-center gap-1.5">
                        <Calendar className="h-3 w-3 text-primary" />
                        {schedule ? format(new Date(schedule.departureTime), "MMM dd, HH:mm") : "Unscheduled"}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-1 flex-wrap">
                        {b.seatIds.map(seat => (
                          <span key={seat} className="px-1.5 py-0.5 rounded bg-white/10 border border-white/10 text-[10px] font-bold">
                            {seat}
                          </span>
                        ))}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-col gap-1">
                        <span className="font-bold text-xs">KES {b.totalAmount.toLocaleString()}</span>
                        <span className={cn(
                          "px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-tighter w-fit",
                          b.paymentStatus === "paid" ? "bg-green-500/10 text-green-500" : "bg-yellow-500/10 text-yellow-500"
                        )}>
                          {b.paymentStatus}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <span className={cn(
                        "flex items-center gap-1.5 font-bold text-xs",
                        b.status === "confirmed" ? "text-primary" : 
                        b.status === "pending" ? "text-yellow-500" : "text-red-500"
                      )}>
                        {b.status === "confirmed" ? <CheckCircle className="h-3 w-3" /> : 
                         b.status === "pending" ? <Clock className="h-3 w-3" /> : <XCircle className="h-3 w-3" />}
                        {b.status}
                      </span>
                    </TableCell>
                    <TableCell className="text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" className="h-8 w-8 p-0 hover:bg-white/10 rounded-full">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="glass-card border-white/10 w-48">
                          <DropdownMenuLabel className="text-[10px] uppercase font-bold text-muted-foreground">Modify Status</DropdownMenuLabel>
                          <DropdownMenuItem onClick={() => handleUpdateStatus(b.id, "confirmed", "paid")} className="gap-2 focus:bg-primary/20">
                            <CheckCircle className="h-4 w-4 text-green-500" /> Confirm & Pay
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleUpdateStatus(b.id, "cancelled")} className="gap-2 focus:bg-red-500/20 text-red-500">
                            <XCircle className="h-4 w-4" /> Cancel Booking
                          </DropdownMenuItem>
                          <DropdownMenuSeparator className="bg-white/10" />
                          <DropdownMenuItem className="gap-2">
                            <CreditCard className="h-4 w-4" /> View Payment
                          </DropdownMenuItem>
                          <DropdownMenuItem className="gap-2">
                            <Phone className="h-4 w-4" /> Contact Passenger
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>

      {hasMore && (
        <div className="flex justify-center pt-8">
          <Button 
            onClick={() => fetchData(true)} 
            disabled={isLoadingMore}
            variant="outline"
            className="rounded-2xl h-14 px-12 border-white/10 glass font-black uppercase tracking-widest text-[10px] hover:bg-primary hover:text-primary-foreground transition-all"
          >
            {isLoadingMore ? (
              <Loader2 className="h-4 w-4 animate-spin mr-2" />
            ) : (
              <Ticket className="h-4 w-4 mr-2" />
            )}
            Load More Bookings
          </Button>
        </div>
      )}
    </div>
  );
}
