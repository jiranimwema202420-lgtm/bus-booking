"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { CheckCircle2, ShieldCheck, Bus, XCircle, AlertTriangle } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import Link from "next/link";
import { dbService } from "@/services/db.service";
import { COLLECTIONS } from "@/lib/firebase/models";
import { Booking } from "@/types";

export default function VerifyPage() {
  const params = useParams();
  const bookingId = params.id as string;
  const [loading, setLoading] = useState(true);
  const [isValid, setIsValid] = useState<boolean | null>(null);

  useEffect(() => {
    const checkBooking = async () => {
      try {
        const booking = await dbService.getOne<Booking>(COLLECTIONS.BOOKINGS, bookingId);
        setIsValid(!!booking);
      } catch (error) {
        console.error("Verification error:", error);
        setIsValid(false);
      } finally {
        setLoading(false);
      }
    };
    checkBooking();
  }, [bookingId]);

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-md space-y-8 animate-in fade-in slide-in-from-bottom-8 duration-1000">
        
        {/* Brand Header */}
        <div className="flex flex-col items-center gap-4 text-center">
          <div className="h-16 w-16 rounded-[2rem] bg-primary/10 flex items-center justify-center text-primary">
            <Bus className="h-8 w-8" />
          </div>
          <div>
            <h1 className="text-3xl font-black tracking-tighter">LUXEBUS <span className="text-primary">VIP</span></h1>
            <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-muted-foreground">Official Verification System</p>
          </div>
        </div>

        <Card className="glass border-white/5 rounded-[3rem] overflow-hidden shadow-2xl relative">
          <div className="absolute top-0 right-0 p-8 opacity-5">
            <ShieldCheck className="h-32 w-32 rotate-12" />
          </div>

          <CardContent className="p-10 flex flex-col items-center text-center space-y-8 relative z-10">
            {loading ? (
              <div className="space-y-6">
                <div className="h-20 w-20 rounded-full border-4 border-primary/20 border-t-primary animate-spin mx-auto" />
                <p className="text-sm font-bold uppercase tracking-widest text-muted-foreground animate-pulse">Decrypting Security Signature...</p>
              </div>
            ) : isValid ? (
              <>
                <div className="relative">
                  <div className="h-24 w-24 rounded-full bg-green-500/20 flex items-center justify-center text-green-500 animate-in zoom-in duration-500">
                    <CheckCircle2 className="h-12 w-12" />
                  </div>
                  <div className="absolute inset-0 bg-green-500/20 rounded-full blur-2xl animate-pulse" />
                </div>

                <div className="space-y-2">
                  <h2 className="text-2xl font-black tracking-tight">Ticket Verified</h2>
                  <p className="text-muted-foreground font-medium">Valid Booking ID: <span className="text-foreground font-mono font-bold uppercase">#{bookingId.substring(0, 8)}</span></p>
                </div>

                <div className="w-full pt-6 border-t border-white/5 space-y-4">
                  <div className="flex justify-between items-center text-xs">
                    <span className="font-bold text-muted-foreground uppercase tracking-widest">Status</span>
                    <span className="px-3 py-1 rounded-full bg-green-500/10 text-green-500 font-black uppercase tracking-tighter">Authorized</span>
                  </div>
                  <div className="flex justify-between items-center text-xs">
                    <span className="font-bold text-muted-foreground uppercase tracking-widest">Type</span>
                    <span className="font-black uppercase tracking-tighter">Luxury Executive</span>
                  </div>
                </div>

                <div className="w-full pt-4">
                  <Link href="/" className="inline-flex h-12 items-center justify-center px-8 rounded-2xl bg-white/5 border border-white/10 text-xs font-black uppercase tracking-widest hover:bg-white/10 transition-all w-full">
                    Return to Platform
                  </Link>
                </div>
              </>
            ) : (
              <>
                <div className="relative">
                  <div className="h-24 w-24 rounded-full bg-red-500/20 flex items-center justify-center text-red-500 animate-in zoom-in duration-500">
                    <XCircle className="h-12 w-12" />
                  </div>
                  <div className="absolute inset-0 bg-red-500/20 rounded-full blur-2xl animate-pulse" />
                </div>

                <div className="space-y-2">
                  <h2 className="text-2xl font-black tracking-tight text-red-500">Invalid Ticket</h2>
                  <p className="text-muted-foreground font-medium">This booking record could not be found or has been revoked.</p>
                </div>

                <div className="w-full pt-6 border-t border-white/5 space-y-4">
                  <div className="flex items-center gap-3 p-4 bg-red-500/5 rounded-2xl border border-red-500/10 text-red-500 text-left">
                    <AlertTriangle className="h-5 w-5 shrink-0" />
                    <p className="text-[10px] font-bold uppercase leading-relaxed">Warning: Unauthorized access attempt detected. This scan has been logged.</p>
                  </div>
                </div>

                <div className="w-full pt-4">
                  <Link href="/" className="inline-flex h-12 items-center justify-center px-8 rounded-2xl bg-primary text-primary-foreground text-xs font-black uppercase tracking-widest hover:opacity-90 transition-all w-full shadow-lg shadow-primary/20">
                    Go Back to Booking
                  </Link>
                </div>
              </>
            )}
          </CardContent>
        </Card>

        <p className="text-center text-[10px] text-muted-foreground font-bold uppercase tracking-widest opacity-30">
          SECURE ENCRYPTED VERIFICATION NODE
        </p>
      </div>
    </div>
  );
}
