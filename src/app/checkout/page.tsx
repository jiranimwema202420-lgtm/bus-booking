"use client";

import { useState, useEffect } from "react";
import { useBookingStore } from "@/store/useBookingStore";
import { useAuthStore } from "@/store/useAuthStore";
import { dbService } from "@/services/db.service";
import { COLLECTIONS } from "@/lib/firebase/models";
import { Booking, Payment, Schedule } from "@/types";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { 
  ArrowLeft, 
  CheckCircle2, 
  Phone, 
  User as UserIcon, 
  Loader2, 
  AlertCircle, 
  Smartphone,
  ShieldCheck,
  Zap,
  Printer,
  LayoutDashboard,
  ArrowRight,
  Bus,
  Calendar as CalendarIcon
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import Ticket from "@/components/booking/Ticket";
import BookingStepper from "@/components/booking/BookingStepper";
import BackButton from "@/components/shared/BackButton";

export default function CheckoutPage() {
  const { selectedSchedule, selectedSeats, searchCriteria, clearSelection } = useBookingStore();
  const { user, loginAsGuest } = useAuthStore();
  const router = useRouter();
  
  const [phone, setPhone] = useState("");
  const [guestName, setGuestName] = useState("");
  const [guestPhone, setGuestPhone] = useState("");
  const [localIp, setLocalIp] = useState("localhost");
  const [passengerNames, setPassengerNames] = useState<Record<string, string>>({});
  const [isProcessing, setIsProcessing] = useState(false);
  const [processingStep, setProcessingStep] = useState<"initiating" | "waiting" | "finalizing">("initiating");
  const [paymentSuccess, setPaymentSuccess] = useState(false);
  const [bookingRef, setBookingRef] = useState("");

  const totalAmount = (selectedSchedule?.price || 0) * selectedSeats.length;

  useEffect(() => {
    if (user && !phone) {
      setPhone(user.phoneNumber || "");
    }
  }, [user, phone]);

  if (selectedSeats.length === 0 && !paymentSuccess) {
    return (
      <div className="container mx-auto px-4 py-24 flex flex-col items-center text-center max-w-lg animate-in fade-in duration-700">
        <div className="w-20 h-20 bg-white/5 rounded-3xl flex items-center justify-center mb-8 rotate-12">
          <AlertCircle className="h-10 w-10 text-muted-foreground" />
        </div>
        <h1 className="text-3xl font-black tracking-tighter mb-4">Cart is Empty</h1>
        <p className="text-muted-foreground mb-8 font-medium leading-relaxed">It looks like you haven't selected any seats yet. Let's get you back on track.</p>
        <Link href="/" className={cn(buttonVariants(), "h-14 px-10 rounded-2xl font-bold shadow-lg shadow-primary/20")}>
          Browse Destinations
        </Link>
      </div>
    );
  }

  const handleMpesaPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!phone || !user || !selectedSchedule) return;
    
    setIsProcessing(true);
    setProcessingStep("initiating");
    
    try {
      // Step 1: Initiating
      await new Promise(resolve => setTimeout(resolve, 1500));
      setProcessingStep("waiting");
      
      // Step 2: Waiting for PIN (Simulated)
      await new Promise(resolve => setTimeout(resolve, 4000));
      setProcessingStep("finalizing");
      
      // Step 3: Database operations
      const newBooking: Omit<Booking, "id"> = {
        userId: user.id,
        scheduleId: selectedSchedule.id,
        seatIds: selectedSeats.map(s => s.id),
        totalAmount,
        status: "confirmed",
        paymentStatus: "paid",
        createdAt: Date.now()
      };
      
      const bookingId = await dbService.create<Booking>(COLLECTIONS.BOOKINGS, newBooking);
      setBookingRef(bookingId);

      const newPayment: Omit<Payment, "id"> = {
        bookingId,
        amount: totalAmount,
        method: "mpesa_express",
        mpesaReceiptNumber: "LX" + Math.random().toString(36).substr(2, 8).toUpperCase(),
        phoneNumber: phone,
        status: "completed",
        createdAt: Date.now(),
        updatedAt: Date.now()
      };
      await dbService.create<Payment>(COLLECTIONS.PAYMENTS, newPayment);

      // Update schedule availability
      await dbService.update(COLLECTIONS.SCHEDULES, selectedSchedule.id, {
        availableSeats: Math.max(0, selectedSchedule.availableSeats - selectedSeats.length)
      });
      
      setPaymentSuccess(true);
      toast.success("Payment Received! Journey Confirmed.");
    } catch (error) {
      toast.error("Transaction failed. Please check your balance and try again.");
    } finally {
      setIsProcessing(false);
    }
  };

  if (paymentSuccess) {
    return (
      <div className="container mx-auto px-4 py-16 md:py-24 flex flex-col items-center max-w-2xl animate-in fade-in slide-in-from-bottom-8 duration-1000">
        <BookingStepper currentStep={4} />
        <div className="relative mb-10">
          <div className="w-24 h-24 bg-primary rounded-[2.5rem] flex items-center justify-center shadow-2xl shadow-primary/30 relative z-10 animate-in zoom-in duration-700 delay-300">
            <CheckCircle2 className="w-12 h-12 text-primary-foreground" />
          </div>
          <div className="absolute inset-0 bg-primary/20 rounded-[2.5rem] blur-2xl animate-pulse" />
        </div>

        <div className="text-center space-y-4 mb-12">
          <h1 className="text-4xl md:text-6xl font-black tracking-tighter">You're All Set!</h1>
          <p className="text-muted-foreground text-lg font-medium max-w-md mx-auto">
            Your luxury journey is confirmed. A digital ticket has been sent to <span className="text-foreground font-bold">{user?.email}</span>.
          </p>
        </div>
        
        <div className="w-full max-w-sm mb-8 no-print animate-in fade-in slide-in-from-top-4 duration-700 delay-500">
          <div className="glass border-white/5 rounded-2xl p-4 flex items-center gap-4">
            <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary shrink-0">
              <Smartphone className="h-5 w-5" />
            </div>
            <div className="flex-1 space-y-1">
              <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Mobile Test Sync</p>
              <input 
                value={localIp}
                onChange={(e) => setLocalIp(e.target.value)}
                placeholder="Enter your computer IP"
                className="w-full bg-transparent border-none p-0 text-sm font-bold focus:ring-0 placeholder:opacity-30"
              />
            </div>
          </div>
          <p className="text-[9px] text-center mt-2 text-muted-foreground font-medium opacity-50 italic">
            Enter your PC IP (e.g. 192.168.1.100) to scan on phone
          </p>
        </div>

        <div className="print-section w-full">
          <Ticket 
            bookingId={bookingRef}
            origin={searchCriteria.origin}
            destination={searchCriteria.destination}
            date={selectedSchedule?.departureTime || Date.now()}
            seats={selectedSeats.map(s => s.id)}
            amount={totalAmount}
            primaryPassenger={user?.displayName || "Guest Passenger"}
            travelerNames={passengerNames}
            overrideOrigin={localIp.includes(".") ? `http://${localIp}:3000` : undefined}
          />
        </div>

        <div className="flex flex-col sm:flex-row gap-4 w-full mt-12 print:hidden">
          <Button variant="outline" className="flex-1 h-14 rounded-2xl border-white/10 glass text-xs font-black uppercase tracking-widest hover:bg-white/5" onClick={() => window.print()}>
            <Printer className="h-4 w-4 mr-2" /> Print Ticket
          </Button>
          <Button 
            className="flex-1 h-14 rounded-2xl font-black uppercase tracking-widest text-xs shadow-xl shadow-primary/20" 
            onClick={() => { clearSelection(); router.push("/"); }}
          >
            <LayoutDashboard className="h-4 w-4 mr-2" /> Return Home
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-12 max-w-6xl animate-in fade-in duration-700">
      <BookingStepper currentStep={3} />
      <div className="flex items-center gap-6 mb-12">
        <BackButton label="Back to Seats" className="mb-0" />
        <h1 className="text-4xl font-black tracking-tighter">Finalize Journey</h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
        {/* Main Content */}
        <div className="lg:col-span-8 space-y-12">
          
          {/* Passenger Details */}
          <section className="space-y-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-primary/10 text-primary flex items-center justify-center">
                <UserIcon className="h-5 w-5" />
              </div>
              <h2 className="text-2xl font-black tracking-tight">Passenger Details</h2>
            </div>
            
            {!user ? (
              <div className="p-8 glass border-white/5 rounded-3xl space-y-6 animate-in slide-in-from-top-4 duration-500">
                <p className="text-sm text-muted-foreground font-medium mb-4">You're not signed in. Continue as a guest to finalize your booking.</p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Full Name</Label>
                    <Input 
                      placeholder="e.g. John Doe"
                      value={guestName}
                      onChange={(e) => setGuestName(e.target.value)}
                      className="h-14 bg-white/5 border-white/10 rounded-2xl focus:border-primary/40"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Phone Number</Label>
                    <Input 
                      placeholder="e.g. 0700 000 000"
                      value={guestPhone}
                      onChange={(e) => setGuestPhone(e.target.value)}
                      className="h-14 bg-white/5 border-white/10 rounded-2xl focus:border-primary/40"
                    />
                  </div>
                </div>
                <Button 
                  onClick={() => {
                    if (guestName && guestPhone) {
                      loginAsGuest(guestName, guestPhone);
                      toast.success(`Welcome, ${guestName}!`);
                    } else {
                      toast.error("Please provide name and phone number");
                    }
                  }}
                  className="w-full h-14 rounded-2xl font-black uppercase tracking-widest text-xs"
                >
                  Confirm Guest Details
                </Button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-8 glass border-white/5 rounded-3xl">
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Full Name</Label>
                  <div className="h-12 px-4 rounded-xl bg-white/5 border border-white/10 flex items-center font-bold">
                    {user?.displayName}
                  </div>
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Account Status</Label>
                  <div className="h-12 px-4 rounded-xl bg-white/5 border border-white/10 flex items-center font-bold text-muted-foreground capitalize">
                    {user?.isGuest ? "Guest Traveler" : user?.role}
                  </div>
                </div>
              </div>
            )}
          </section>

          {/* Payment Section */}
          <section className="space-y-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-[#4CAF50]/10 text-[#4CAF50] flex items-center justify-center">
                <Smartphone className="h-5 w-5" />
              </div>
              <h2 className="text-2xl font-black tracking-tight">Payment Method</h2>
            </div>

            <div className={cn(
              "p-8 glass border-white/5 rounded-3xl relative overflow-hidden transition-all duration-500",
              isProcessing && "opacity-50 pointer-events-none"
            )}>
              <div className="flex items-center gap-4 mb-8">
                <div className="p-3 bg-white/5 rounded-2xl border border-white/10">
                  <img src="https://upload.wikimedia.org/wikipedia/commons/1/15/M-PESA_LOGO-01.svg" className="h-6 w-auto" alt="M-Pesa" />
                </div>
                <div>
                  <p className="font-black text-lg">M-Pesa Express (STK Push)</p>
                  <p className="text-xs text-muted-foreground font-medium uppercase tracking-widest">Safe, instant, and secure</p>
                </div>
              </div>

              <form onSubmit={handleMpesaPayment} className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="phone" className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">M-Pesa Phone Number</Label>
                  <div className="relative group">
                    <Phone className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground group-focus-within:text-primary transition-colors" />
                    <Input 
                      id="phone" 
                      type="tel" 
                      placeholder="e.g. 0700 000 000" 
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      required
                      className="pl-12 h-14 bg-background/40 border-white/10 focus:border-primary/50 text-lg font-bold rounded-2xl transition-all" 
                    />
                  </div>
                </div>

                {/* Individual Passenger Names */}
                <div className="space-y-4 pt-4">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Traveler Information</Label>
                  {selectedSeats.map((seat, index) => (
                    <div key={seat.id} className="space-y-2 animate-in slide-in-from-left-2" style={{ animationDelay: `${index * 100}ms` }}>
                      <Label htmlFor={`name-${seat.id}`} className="text-[10px] font-bold text-muted-foreground ml-1">
                        Seat {seat.id} Passenger Name
                      </Label>
                      <Input 
                        id={`name-${seat.id}`}
                        placeholder={`Name for Seat ${seat.id}`}
                        value={passengerNames[seat.id] || ""}
                        onChange={(e) => setPassengerNames(prev => ({ ...prev, [seat.id]: e.target.value }))}
                        className="h-12 bg-white/5 border-white/10 rounded-xl focus:border-primary/40"
                        required
                      />
                    </div>
                  ))}
                </div>

                <Button 
                  type="submit" 
                  className="w-full h-16 text-lg font-black uppercase tracking-widest bg-[#4CAF50] hover:bg-[#45a049] text-white shadow-2xl shadow-[#4CAF50]/20 rounded-2xl"
                  disabled={isProcessing || !phone || !user}
                >
                  Pay KES {totalAmount.toLocaleString()}
                </Button>
                <p className="text-[10px] text-center text-muted-foreground font-bold uppercase tracking-widest opacity-40">
                  Secure checkout powered by M-Pesa API
                </p>
              </form>

              {/* Processing Overlay */}
              {isProcessing && (
                <div className="absolute inset-0 bg-background/80 backdrop-blur-sm flex flex-col items-center justify-center p-8 text-center animate-in fade-in duration-300">
                  <div className="relative mb-8">
                    <Loader2 className="h-20 w-20 animate-spin text-primary opacity-20" />
                    <Smartphone className="h-10 w-10 text-primary absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 animate-bounce" />
                  </div>
                  
                  <div className="space-y-2">
                    <h3 className="text-2xl font-black tracking-tighter">
                      {processingStep === "initiating" && "Initiating Secure Link..."}
                      {processingStep === "waiting" && "Waiting for M-Pesa PIN..."}
                      {processingStep === "finalizing" && "Confirming reservation..."}
                    </h3>
                    <p className="text-muted-foreground font-medium">
                      {processingStep === "waiting" 
                        ? "Check your phone for the STK prompt and enter your M-Pesa PIN." 
                        : "Please do not refresh this page."}
                    </p>
                  </div>
                </div>
              )}
            </div>
          </section>
        </div>

        {/* Sidebar Summary */}
        <div className="lg:col-span-4 h-fit sticky top-24">
          <Card className="glass border-white/5 rounded-[2.5rem] overflow-hidden">
            <div className="p-8 bg-white/5 border-b border-white/5">
              <h3 className="text-xl font-black tracking-tighter">Journey Summary</h3>
            </div>
            
            <CardContent className="p-8 space-y-8">
              <div className="space-y-6">
                <div className="flex items-center gap-4">
                  <div className="h-10 w-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                    <Bus className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Route</p>
                    <p className="text-sm font-bold">{searchCriteria.origin} to {searchCriteria.destination}</p>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <div className="h-10 w-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                    <CalendarIcon className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Departure</p>
                    <p className="text-sm font-bold">
                      {searchCriteria.date ? format(searchCriteria.date, "MMM dd") : "Today"} at {selectedSchedule ? format(new Date(selectedSchedule.departureTime), "HH:mm") : "---"}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <div className="h-10 w-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                    <ShieldCheck className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Selected Seats</p>
                    <div className="flex gap-1.5 mt-0.5">
                      {selectedSeats.map(s => (
                        <span key={s.id} className="text-xs font-black text-primary">{s.id}</span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <div className="pt-8 border-t border-white/5 space-y-4">
                <div className="flex justify-between items-center text-sm">
                  <span className="text-muted-foreground font-bold uppercase tracking-widest text-[10px]">Subtotal</span>
                  <span className="font-bold">KES {totalAmount.toLocaleString()}</span>
                </div>
                <div className="flex justify-between items-center text-sm">
                  <span className="text-muted-foreground font-bold uppercase tracking-widest text-[10px]">Service Fee</span>
                  <span className="text-green-500 font-black tracking-widest text-[10px]">INCLUDED</span>
                </div>
                <div className="flex justify-between items-center pt-4">
                  <span className="text-2xl font-black tracking-tighter">Total</span>
                  <span className="text-3xl font-black text-primary tracking-tighter">KES {totalAmount.toLocaleString()}</span>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-primary/5 border border-primary/10 flex items-start gap-3">
                <Zap className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                <p className="text-[10px] text-muted-foreground font-medium leading-relaxed">
                  By confirming, you agree to our <span className="text-foreground underline">Luxury Service Standards</span> and ticket cancellation policies.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
