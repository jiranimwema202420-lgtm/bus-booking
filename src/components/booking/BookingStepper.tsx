"use client";

import { cn } from "@/lib/utils";
import { Check } from "lucide-react";

interface Step {
  id: number;
  label: string;
}

interface BookingStepperProps {
  currentStep: number;
}

const steps: Step[] = [
  { id: 1, label: "Find Trip" },
  { id: 2, label: "Select Seats" },
  { id: 3, label: "Checkout" },
  { id: 4, label: "Confirmation" }
];

export default function BookingStepper({ currentStep }: BookingStepperProps) {
  return (
    <div className="w-full py-6 mb-8">
      <div className="flex items-center justify-between max-w-2xl mx-auto px-4">
        {steps.map((step, index) => (
          <div key={step.id} className="flex items-center flex-1 last:flex-none">
            <div className="flex flex-col items-center relative">
              <div 
                className={cn(
                  "w-10 h-10 rounded-2xl flex items-center justify-center border-2 transition-all duration-500",
                  currentStep > step.id ? "bg-primary border-primary text-primary-foreground" :
                  currentStep === step.id ? "bg-primary/20 border-primary text-primary shadow-lg shadow-primary/20 scale-110" :
                  "bg-white/5 border-white/10 text-muted-foreground"
                )}
              >
                {currentStep > step.id ? (
                  <Check className="w-5 h-5 font-bold" />
                ) : (
                  <span className="font-black text-xs">{step.id}</span>
                )}
              </div>
              <span 
                className={cn(
                  "absolute -bottom-7 text-[10px] font-black uppercase tracking-widest whitespace-nowrap transition-colors duration-500",
                  currentStep >= step.id ? "text-foreground" : "text-muted-foreground/50"
                )}
              >
                {step.label}
              </span>
            </div>
            
            {index < steps.length - 1 && (
              <div className="flex-1 h-0.5 mx-4 bg-white/5 relative overflow-hidden">
                <div 
                  className="absolute inset-0 bg-primary transition-transform duration-1000 origin-left"
                  style={{ transform: `scaleX(${currentStep > step.id ? 1 : 0})` }}
                />
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
