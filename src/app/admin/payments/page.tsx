"use client";

import { useState, useEffect } from "react";
import { dbService } from "@/services/db.service";
import { COLLECTIONS } from "@/lib/firebase/models";
import { useAuthStore } from "@/store/useAuthStore";
import { Payment, Booking, User, AuditLog } from "@/types";
import { 
  CreditCard, 
  TrendingUp, 
  DollarSign, 
  Activity, 
  Search, 
  Download, 
  CheckCircle2, 
  XCircle, 
  Clock, 
  Smartphone,
  Calendar,
  Loader2,
  ArrowUpRight,
  ArrowDownRight,
  ShieldCheck,
  History
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { 
  Dialog, 
  DialogContent, 
  DialogDescription, 
  DialogFooter, 
  DialogHeader, 
  DialogTitle 
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { format, startOfDay, subDays } from "date-fns";
import { orderBy, QueryDocumentSnapshot, DocumentData } from "firebase/firestore";
import { notificationService } from "@/services/notification.service";
import BackButton from "@/components/shared/BackButton";

export default function AdminPaymentsPage() {
  const { user: admin } = useAuthStore();
  const [payments, setPayments] = useState<Payment[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [activeView, setActiveView] = useState<"transactions" | "audit">("transactions");
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState<Payment["status"] | "all">("all");
  const [selectedPayment, setSelectedPayment] = useState<Payment | null>(null);
  const [manualReceipt, setManualReceipt] = useState("");
  const [lastDoc, setLastDoc] = useState<QueryDocumentSnapshot<DocumentData> | null>(null);
  const [hasMore, setHasMore] = useState(true);

  const fetchData = async (isLoadMore = false) => {
    if (isLoadMore) setIsLoadingMore(true);
    else setIsLoading(true);

    try {
      const [b, u, a] = await Promise.all([
        dbService.getAll<Booking>(COLLECTIONS.BOOKINGS),
        dbService.getAll<User>(COLLECTIONS.USERS),
        dbService.getAll<AuditLog>(COLLECTIONS.AUDIT_LOGS)
      ]);
      
      const { data, lastDoc: newLastDoc } = await dbService.getPaginated<Payment>(
        COLLECTIONS.PAYMENTS, 
        20, 
        isLoadMore ? lastDoc! : undefined,
        [orderBy("createdAt", "desc")]
      );

      if (isLoadMore) {
        setPayments(prev => [...prev, ...data]);
      } else {
        setPayments(data);
      }
      
      setLastDoc(newLastDoc);
      setHasMore(data.length === 20);
      setBookings(b);
      setUsers(u);
      setAuditLogs(a.sort((a, b) => b.timestamp - a.timestamp));
    } catch (e) {
      toast.error("Failed to load financial data");
    } finally {
      setIsLoading(false);
      setIsLoadingMore(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleSeed = async () => {
    if (!confirm("This will seed initial production data (Destinations, Vehicles, Routes, Schedules). Proceed?")) return;
    setIsLoading(true);
    try {
      await dbService.seedData();
      toast.success("System seeded successfully with production data");
      await fetchData();
    } catch (e) {
      toast.error("Seeding failed");
    } finally {
      setIsLoading(false);
    }
  };

  const handleReconcile = async () => {
    if (!selectedPayment || !manualReceipt || !admin) {
      toast.error("Required data missing");
      return;
    }

    setIsLoadingMore(true);
    try {
      // 1. Update Payment
      await dbService.update(COLLECTIONS.PAYMENTS, selectedPayment.id, {
        status: "completed",
        mpesaReceiptNumber: manualReceipt.toUpperCase()
      });

      // 2. Update Linked Booking
      if (selectedPayment.bookingId) {
        await dbService.update(COLLECTIONS.BOOKINGS, selectedPayment.bookingId, {
          paymentStatus: "paid",
          status: "confirmed"
        });

        const booking = bookings.find(b => b.id === selectedPayment.bookingId);
        const user = users.find(u => u.id === booking?.userId);
        if (user?.email) {
          await notificationService.sendBookingConfirmation(user.email, selectedPayment.bookingId);
        }
      }

      // 3. Log Audit Entry
      await dbService.create(COLLECTIONS.AUDIT_LOGS, {
        adminId: admin.id,
        adminName: admin.displayName || admin.email,
        action: "manual_reconciliation",
        targetId: selectedPayment.id,
        targetType: "payment",
        details: `Reconciled payment ${selectedPayment.id} with manual receipt ${manualReceipt.toUpperCase()}`,
        timestamp: Date.now()
      });

      // 4. Send SMS
      await notificationService.sendPaymentReceipt(
        selectedPayment.phoneNumber, 
        selectedPayment.amount, 
        manualReceipt.toUpperCase()
      );

      toast.success("Transaction reconciled and logged");
      setSelectedPayment(null);
      setManualReceipt("");
      fetchData();
    } catch (e) {
      toast.error("Reconciliation failed");
    } finally {
      setIsLoadingMore(false);
    }
  };

  const stats = {
    totalRevenue: payments.filter(p => p.status === "completed").reduce((sum, p) => sum + p.amount, 0),
    todayRevenue: payments
      .filter(p => p.status === "completed" && p.createdAt >= startOfDay(new Date()).getTime())
      .reduce((sum, p) => sum + p.amount, 0),
    pendingAmount: payments.filter(p => p.status === "pending").reduce((sum, p) => sum + p.amount, 0),
    transactionCount: payments.length,
    failedCount: payments.filter(p => p.status === "failed").length
  };

  const filteredPayments = payments.filter(p => {
    const searchStr = `${p.mpesaReceiptNumber} ${p.phoneNumber} ${p.id}`.toLowerCase();
    const matchesSearch = searchStr.includes(searchTerm.toLowerCase());
    const matchesStatus = filterStatus === "all" || p.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  // Calculate daily revenue for the last 7 days for the chart
  const last7Days = Array.from({ length: 7 }, (_, i) => {
    const d = subDays(new Date(), i);
    const dayStart = startOfDay(d).getTime();
    const dayEnd = dayStart + 86400000;
    const rev = payments
      .filter(p => p.status === "completed" && p.createdAt >= dayStart && p.createdAt < dayEnd)
      .reduce((sum, p) => sum + p.amount, 0);
    return { label: format(d, "EEE"), value: rev };
  }).reverse();

  const maxDailyRevenue = Math.max(...last7Days.map(d => d.value), 1000);

  if (isLoading) {
    return (
      <div className="flex h-[80vh] w-full flex-col items-center justify-center gap-6">
        <div className="relative">
          <Loader2 className="h-16 w-16 animate-spin text-primary opacity-20" />
          <DollarSign className="h-8 w-8 text-primary absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
        </div>
        <p className="text-xl font-black tracking-tighter uppercase animate-pulse">Decrypting Financials...</p>
      </div>
    );
  }

  return (
    <div className="p-8 space-y-10 animate-in fade-in duration-700">
      <BackButton href="/dashboard" label="Console Home" className="mb-0" />
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-8">
        <div>
          <h1 className="text-5xl font-black tracking-tighter italic">Financial Center</h1>
          <p className="text-muted-foreground font-medium mt-1">Monitor revenue and track M-Pesa transaction health.</p>
        </div>
        <div className="flex gap-4 w-full lg:w-auto">
          <Button onClick={handleSeed} variant="outline" className="flex-1 lg:flex-none rounded-2xl h-14 px-8 border-white/10 glass font-black uppercase tracking-widest text-[10px]">
            <Zap className="h-4 w-4 mr-2" /> Seed System
          </Button>
          <Button variant="outline" className="flex-1 lg:flex-none rounded-2xl h-14 px-8 border-white/10 glass font-black uppercase tracking-widest text-[10px]">
            <Calendar className="h-4 w-4 mr-2" /> Custom Range
          </Button>
          <Button className="flex-1 lg:flex-none rounded-2xl h-14 px-8 bg-primary text-primary-foreground font-black uppercase tracking-widest text-[10px] shadow-lg shadow-primary/20">
            <Download className="h-4 w-4 mr-2" /> Export JSON/CSV
          </Button>
        </div>
      </div>

      {/* Revenue Trend & Hero Stats */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-8">
        <Card className="xl:col-span-8 glass border-white/5 overflow-hidden">
          <CardHeader className="flex flex-row items-center justify-between pb-8">
            <div>
              <CardTitle className="text-lg font-bold flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-primary" /> Revenue Velocity
              </CardTitle>
              <p className="text-xs text-muted-foreground uppercase tracking-widest font-bold mt-1">Last 7 Active Days</p>
            </div>
            <div className="text-right">
              <span className="text-2xl font-black text-primary">KES {stats.totalRevenue.toLocaleString()}</span>
              <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest">Gross Network Volume</p>
            </div>
          </CardHeader>
          <CardContent>
            <div className="h-48 flex items-end justify-between gap-4 px-4">
              {last7Days.map((day, i) => (
                <div key={i} className="flex-1 flex flex-col items-center gap-4 group">
                  <div className="relative w-full flex flex-col items-center justify-end h-full">
                    <div 
                      className="w-full max-w-[40px] bg-primary/20 rounded-t-xl group-hover:bg-primary/40 transition-all duration-500 relative"
                      style={{ height: `${(day.value / maxDailyRevenue) * 100}%` }}
                    >
                      <div className="absolute -top-8 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity bg-primary text-primary-foreground text-[10px] font-black px-2 py-1 rounded pointer-events-none whitespace-nowrap">
                        KES {day.value.toLocaleString()}
                      </div>
                    </div>
                  </div>
                  <span className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">{day.label}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <div className="xl:col-span-4 grid grid-cols-1 gap-6">
          {[
            { label: "Today's Revenue", value: `KES ${stats.todayRevenue.toLocaleString()}`, icon: DollarSign, color: "text-green-500" },
            { label: "Failed Attempts", value: stats.failedCount, icon: XCircle, color: "text-red-500" },
            { label: "Pending Buffer", value: `KES ${stats.pendingAmount.toLocaleString()}`, icon: Clock, color: "text-yellow-500" },
          ].map((stat, i) => (
            <Card key={i} className="glass border-white/5 group hover:border-primary/30 transition-all">
              <CardContent className="p-6 flex items-center justify-between">
                <div>
                  <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-1">{stat.label}</p>
                  <h3 className="text-2xl font-black">{stat.value}</h3>
                </div>
                <div className={cn("p-4 rounded-2xl bg-white/5", stat.color)}>
                  <stat.icon className="h-6 w-6" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      <div className="space-y-8 pt-8">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
          <div className="space-y-4">
            <div className="flex items-center gap-6 mb-2">
              <button 
                onClick={() => setActiveView("transactions")}
                className={cn(
                  "text-xl font-bold flex items-center gap-2 pb-2 transition-all border-b-2",
                  activeView === "transactions" ? "border-primary text-foreground" : "border-transparent text-muted-foreground hover:text-foreground"
                )}
              >
                <CreditCard className="h-5 w-5" /> Live Transactions
              </button>
              <button 
                onClick={() => setActiveView("audit")}
                className={cn(
                  "text-xl font-bold flex items-center gap-2 pb-2 transition-all border-b-2",
                  activeView === "audit" ? "border-primary text-foreground" : "border-transparent text-muted-foreground hover:text-foreground"
                )}
              >
                <ShieldCheck className="h-5 w-5" /> Audit Registry
              </button>
            </div>

            {activeView === "transactions" ? (
              <div className="flex flex-wrap gap-2 p-1.5 glass border-white/5 rounded-2xl w-fit">
                {(["all", "completed", "pending", "failed"] as const).map((status) => (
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
                  </button>
                ))}
              </div>
            ) : (
              <p className="text-xs text-muted-foreground font-medium italic">Tracking all administrative overrides and financial reconciliations.</p>
            )}
          </div>
          
          <div className="relative w-full md:w-96">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
            <Input 
              placeholder={activeView === "transactions" ? "Search receipts, phone numbers..." : "Search admin actions..."} 
              className="pl-12 h-14 bg-white/5 border-white/10 rounded-2xl focus:border-primary/50 text-lg font-bold"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>

        <div className="glass-card rounded-3xl overflow-hidden border border-white/5">
          {activeView === "transactions" ? (
            <Table>
              <TableHeader className="bg-white/5">
                <TableRow className="border-white/10 hover:bg-transparent">
                  <TableHead className="font-bold">Transaction Info</TableHead>
                  <TableHead className="font-bold">Customer</TableHead>
                  <TableHead className="font-bold">Amount</TableHead>
                  <TableHead className="font-bold">M-Pesa Receipt</TableHead>
                  <TableHead className="font-bold">Status</TableHead>
                  <TableHead className="text-right font-bold">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredPayments.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-20 text-muted-foreground">
                      No transactions found matching your search.
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredPayments.map((p) => {
                    const booking = bookings.find(b => b.id === p.bookingId);
                    const user = users.find(u => u.id === booking?.userId);

                    return (
                      <TableRow key={p.id} className="border-white/5 hover:bg-white/5 transition-colors group">
                        <TableCell>
                          <div className="flex items-center gap-3">
                            <div className="p-2 rounded-xl bg-white/5 text-muted-foreground">
                              <Smartphone className="h-4 w-4" />
                            </div>
                            <div>
                              <p className="font-bold text-sm">{p.phoneNumber}</p>
                              <p className="text-[10px] text-muted-foreground uppercase flex items-center gap-1">
                                <Calendar className="h-2.5 w-2.5" />
                                {format(new Date(p.createdAt), "MMM dd, HH:mm")}
                              </p>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="text-sm font-medium">{user?.displayName || "Guest Passenger"}</div>
                          <div className="text-[10px] text-muted-foreground truncate max-w-[120px]">{user?.email}</div>
                        </TableCell>
                        <TableCell>
                          <div className="font-black text-primary">KES {p.amount.toLocaleString()}</div>
                        </TableCell>
                        <TableCell>
                          <div className="font-mono text-xs bg-white/5 px-2 py-1 rounded w-fit border border-white/5">
                            {p.mpesaReceiptNumber || "PENDING"}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className={cn(
                            "flex items-center gap-1.5 font-bold text-[10px] uppercase tracking-widest",
                            p.status === "completed" ? "text-green-500" : 
                            p.status === "pending" ? "text-yellow-500" : "text-red-500"
                          )}>
                            {p.status === "completed" ? <CheckCircle2 className="h-3 w-3" /> : 
                             p.status === "pending" ? <Clock className="h-3 w-3" /> : <XCircle className="h-3 w-3" />}
                            {p.status}
                          </div>
                        </TableCell>
                        <TableCell className="text-right">
                          <Button 
                            onClick={() => setSelectedPayment(p)}
                            variant="ghost" 
                            size="sm" 
                            className="h-8 text-[10px] font-bold uppercase tracking-wider text-muted-foreground hover:text-primary"
                            disabled={p.status === "completed"}
                          >
                            Reconcile
                          </Button>
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          ) : (
            <Table>
              <TableHeader className="bg-white/5">
                <TableRow className="border-white/10 hover:bg-transparent">
                  <TableHead className="font-bold">Timestamp</TableHead>
                  <TableHead className="font-bold">Administrator</TableHead>
                  <TableHead className="font-bold">Action</TableHead>
                  <TableHead className="font-bold">Target ID</TableHead>
                  <TableHead className="font-bold">Details</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {auditLogs.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center py-20 text-muted-foreground">
                      <History className="h-12 w-12 mx-auto mb-4 opacity-10" />
                      No audit logs recorded yet.
                    </TableCell>
                  </TableRow>
                ) : (
                  auditLogs.map((log) => (
                    <TableRow key={log.id} className="border-white/5 hover:bg-white/5 transition-colors">
                      <TableCell className="text-[10px] font-bold text-muted-foreground uppercase">
                        {format(new Date(log.timestamp), "MMM dd, HH:mm:ss")}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                            <ShieldCheck className="h-3 w-3" />
                          </div>
                          <span className="font-bold text-xs">{log.adminName}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <span className="px-2 py-0.5 rounded bg-white/5 text-[9px] font-black uppercase tracking-tighter text-primary">
                          {log.action.replace("_", " ")}
                        </span>
                      </TableCell>
                      <TableCell className="font-mono text-[10px] opacity-40">
                        {log.targetId.substring(0, 8)}...
                      </TableCell>
                      <TableCell className="text-xs font-medium text-muted-foreground max-w-xs truncate">
                        {log.details}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          )}
        </div>

        {hasMore && activeView === "transactions" && (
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
                <History className="h-4 w-4 mr-2" />
              )}
              Load More Transactions
            </Button>
          </div>
        )}
      </div>

      {/* Reconciliation Dialog */}
      <Dialog open={!!selectedPayment} onOpenChange={(open) => !open && setSelectedPayment(null)}>
        <DialogContent className="sm:max-w-md glass-card border-white/10 bg-background/95 backdrop-blur-3xl">
          <DialogHeader>
            <DialogTitle className="text-2xl font-black tracking-tighter">Manual Reconciliation</DialogTitle>
            <DialogDescription className="text-muted-foreground font-medium">
              Manually verify a payment for <span className="text-primary font-bold">{selectedPayment?.phoneNumber}</span>.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-6 py-6">
            <div className="p-4 rounded-2xl bg-white/5 border border-white/5 space-y-2">
              <div className="flex justify-between text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                <span>Transaction Amount</span>
                <span className="text-primary">KES {selectedPayment?.amount.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                <span>Payment Reference</span>
                <span className="font-mono">{selectedPayment?.id.substring(0, 12).toUpperCase()}</span>
              </div>
            </div>
            
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">M-Pesa Receipt Number</label>
              <Input 
                placeholder="e.g. QWE123RTY4" 
                value={manualReceipt}
                onChange={(e) => setManualReceipt(e.target.value.toUpperCase())}
                className="h-14 bg-white/5 border-white/10 rounded-2xl focus:border-primary/50 text-lg font-black uppercase tracking-widest"
              />
              <p className="text-[10px] text-muted-foreground ml-1 italic">* Enter the official receipt number from the M-Pesa SMS.</p>
            </div>
          </div>
          <DialogFooter className="bg-transparent border-none px-0 pb-0">
            <Button 
              onClick={handleReconcile}
              disabled={isReconciling || !manualReceipt}
              className="w-full h-14 bg-primary text-primary-foreground font-black uppercase tracking-widest rounded-2xl shadow-lg shadow-primary/20"
            >
              {isReconciling ? <Loader2 className="h-5 w-5 animate-spin" /> : "Verify & Complete Transaction"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
