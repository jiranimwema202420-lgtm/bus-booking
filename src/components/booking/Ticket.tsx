"use client";

import { MapPin, Calendar, Clock, Ticket as TicketIcon, Bus, ShieldCheck } from "lucide-react";
import { format } from "date-fns";
import { cn } from "@/lib/utils";

interface TicketProps {
  bookingId: string;
  origin: string;
  destination: string;
  date: number;
  seats: string[];
  amount: number;
  primaryPassenger: string;
  travelerNames?: Record<string, string>;
  overrideOrigin?: string;
}

export default function Ticket({ 
  bookingId, 
  origin, 
  destination, 
  date, 
  seats, 
  amount, 
  primaryPassenger,
  travelerNames,
  overrideOrigin
}: TicketProps) {
  const finalOrigin = overrideOrigin || (typeof window !== "undefined" ? window.location.origin : "");
  const verifyUrl = `${finalOrigin}/verify/${bookingId}`;
  return (
    <div className="w-full max-w-2xl mx-auto print:max-w-none print:m-0 print:p-0">
      <div className="relative glass border-white/5 rounded-[2.5rem] overflow-hidden shadow-2xl print:shadow-none print:border-black print:text-black print:bg-white">
        
        {/* Header Section */}
        <div className="bg-primary p-8 md:p-10 flex justify-between items-center print:bg-white print:border-b-2 print:border-black">
          <div className="flex items-center gap-4">
            <div className="h-12 w-12 rounded-2xl bg-white/20 flex items-center justify-center text-white print:text-black">
              <Bus className="h-6 w-6" />
            </div>
            <div>
              <h2 className="text-2xl font-black tracking-tighter text-white print:text-black">LUXEBUS <span className="italic opacity-70">VIP</span></h2>
              <p className="text-[10px] font-bold tracking-[0.2em] uppercase text-white/60 print:text-black/60">Digital Boarding Pass</p>
            </div>
          </div>
          <div className="text-right">
            <span className="text-[10px] font-bold uppercase tracking-widest text-white/60 print:text-black/60 block mb-1">Booking Ref</span>
            <span className="text-xl font-mono font-black text-white print:text-black uppercase">#{bookingId.substring(0, 8)}</span>
          </div>
        </div>

        {/* Main Content */}
        <div className="p-8 md:p-12 space-y-10 relative">
          
          {/* Torn Edge Effect (Middle) */}
          <div className="absolute left-0 right-0 top-1/2 -translate-y-1/2 flex justify-between pointer-events-none opacity-20 print:hidden">
            <div className="w-8 h-16 rounded-r-full bg-background -ml-4 border-r border-white/5" />
            <div className="w-8 h-16 rounded-l-full bg-background -mr-4 border-l border-white/5" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
            {/* Left Column: Route & Time */}
            <div className="space-y-8">
              <div className="flex items-center gap-6">
                <div className="flex flex-col items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-primary" />
                  <div className="w-0.5 h-12 bg-white/10 print:bg-black/10" />
                  <div className="w-3 h-3 rounded-full border-2 border-primary" />
                </div>
                <div className="flex-1 space-y-4">
                  <div>
                    <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest block mb-1 print:text-black/60">Departure</span>
                    <p className="text-2xl font-black tracking-tight">{origin}</p>
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest block mb-1 print:text-black/60">Destination</span>
                    <p className="text-2xl font-black tracking-tight">{destination}</p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-6 pt-4">
                <div>
                  <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest block mb-1 print:text-black/60 flex items-center gap-1.5">
                    <Calendar className="h-3 w-3" /> Date
                  </span>
                  <p className="font-black">{format(new Date(date), "MMM dd, yyyy")}</p>
                </div>
                <div>
                  <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest block mb-1 print:text-black/60 flex items-center gap-1.5">
                    <Clock className="h-3 w-3" /> Departure
                  </span>
                  <p className="font-black">{format(new Date(date), "HH:mm")}</p>
                </div>
              </div>
            </div>

            {/* Right Column: QR & Seats */}
            <div className="flex flex-col items-center md:items-end justify-between">
              <div className="p-4 bg-white rounded-3xl shadow-xl print:shadow-none print:border-2 print:border-black overflow-hidden group relative">
                <img 
                  src={`https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(verifyUrl)}&bgcolor=ffffff&color=000000&format=svg`} 
                  alt="Booking QR Code"
                  crossOrigin="anonymous"
                  className="w-32 h-32 md:w-40 md:h-40 object-contain print-qr relative z-20"
                />
                <div className="absolute inset-0 border-2 border-primary/10 rounded-3xl group-hover:border-primary/40 transition-colors pointer-events-none" />
              </div>
              <div className="text-center md:text-right mt-8 w-full">
                <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest block mb-2 print:text-black/60">Primary Traveler</span>
                <p className="text-xl font-black mb-4">{primaryPassenger}</p>
                
                <div className="space-y-2">
                  <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest block mb-2 print:text-black/60">Seat Assignments</span>
                  <div className="flex flex-col gap-2">
                    {seats.map(s => (
                      <div key={s} className="flex items-center justify-center md:justify-end gap-3 group">
                        <span className="text-xs font-bold text-muted-foreground print:text-black/60">{travelerNames?.[s] || "Guest"}</span>
                        <span className="px-3 py-1 rounded-lg bg-primary/10 text-primary font-black text-xs print:border print:border-black print:text-black">
                          SEAT {s}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Footer Info */}
          <div className="pt-10 border-t border-dashed border-white/10 flex flex-col md:flex-row justify-between items-center gap-6 print:border-black print:border-t-2">
            <div className="flex items-center gap-3 text-xs font-bold text-muted-foreground uppercase tracking-widest print:text-black/60">
              <ShieldCheck className="h-4 w-4 text-primary print:text-black" />
              Insured Luxury Travel
            </div>
            <div className="text-right">
              <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest block mb-1 print:text-black/60">Total Fare Paid</span>
              <p className="text-2xl font-black text-primary print:text-black">KES {amount.toLocaleString()}</p>
            </div>
          </div>
        </div>

        {/* Security Strip */}
        <div className="bg-primary/5 p-4 flex justify-center print:hidden">
          <p className="text-[10px] font-bold text-muted-foreground opacity-30 uppercase tracking-[0.5em]">LuxeBus Encryption Verified</p>
        </div>
      </div>
      
      <p className="mt-8 text-center text-xs text-muted-foreground font-medium max-w-sm mx-auto leading-relaxed print:hidden">
        Please present this digital ticket or a printed copy upon boarding. Your chauffeur will assist with luggage and seating.
      </p>

      <style dangerouslySetInnerHTML={{ __html: `
        @media print {
          @page {
            margin: 0;
            size: auto;
          }
          html, body {
            background: white !important;
            color: black !important;
            height: 100%;
            margin: 0 !important;
            padding: 0 !important;
          }
          /* Hide everything */
          body * {
            visibility: hidden !important;
          }
          /* Show only the ticket section */
          .print-section, .print-section * {
            visibility: visible !important;
          }
          .print-section {
            position: absolute !important;
            left: 0 !important;
            top: 0 !important;
            width: 100% !important;
          }
          /* Force text to be black */
          .print-section p, 
          .print-section span, 
          .print-section h1, 
          .print-section h2, 
          .print-section h3, 
          .print-section div {
            color: black !important;
            text-shadow: none !important;
          }
          /* Force images and QR code */
          img, .print-qr {
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
            display: block !important;
            width: 150px !important;
            height: 150px !important;
            opacity: 1 !important;
            filter: none !important;
          }
          /* Remove glass effects and replace with clean borders */
          .glass {
            background: white !important;
            border: 2px solid black !important;
            border-radius: 20px !important;
            box-shadow: none !important;
          }
          /* Ensure no dark backgrounds persist */
          .bg-primary {
            background: #eee !important;
            color: black !important;
          }
        }
      `}} />
    </div>
  );
}
