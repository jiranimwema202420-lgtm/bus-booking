"use client";

import { ShieldCheck, Clock, Star, Heart, MapPin, Bus } from "lucide-react";
import Image from "next/image";

export default function AboutPage() {
  return (
    <div className="flex flex-col items-center">
      {/* Hero */}
      <section className="relative w-full py-24 md:py-40 flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-black/80 via-black/40 to-background z-10" />
        <div 
          className="absolute inset-0 bg-cover bg-center" 
          style={{ backgroundImage: 'url("https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?q=80&w=2069&auto=format&fit=crop")' }} 
        />
        <div className="relative z-20 container px-6 mx-auto text-center">
          <h1 className="text-5xl md:text-8xl font-black tracking-tighter mb-6">THE EXPERIENCE</h1>
          <p className="text-xl text-white/70 max-w-2xl mx-auto">Redefining road travel through comfort, technology, and unmatched hospitality.</p>
        </div>
      </section>

      {/* Content */}
      <section className="container px-6 py-24 mx-auto grid grid-cols-1 md:grid-cols-2 gap-16 items-center">
        <div className="space-y-8">
          <span className="text-primary font-bold tracking-widest uppercase text-sm">Our Philosophy</span>
          <h2 className="text-4xl md:text-6xl font-black tracking-tighter">Beyond a Simple Journey.</h2>
          <p className="text-muted-foreground text-lg leading-relaxed">
            LuxeBus was born from a simple observation: regional travel should be as luxurious as an international first-class flight. 
            We've meticulously designed every touchpoint of our service to ensure that when you step into one of our minibuses, you aren't just traveling—you're arriving.
          </p>
          <div className="grid grid-cols-2 gap-6 pt-4">
            <div className="glass-card p-6 rounded-2xl border-white/5">
              <Star className="text-primary h-8 w-8 mb-4" />
              <h4 className="font-bold mb-1">5-Star Standards</h4>
              <p className="text-xs text-muted-foreground">Premium service in every mile.</p>
            </div>
            <div className="glass-card p-6 rounded-2xl border-white/5">
              <ShieldCheck className="text-primary h-8 w-8 mb-4" />
              <h4 className="font-bold mb-1">Safety First</h4>
              <p className="text-xs text-muted-foreground">Certified drivers & trackers.</p>
            </div>
          </div>
        </div>
        <div className="relative aspect-square rounded-[3rem] overflow-hidden glass border-8 border-white/5">
          <Image 
            src="https://images.unsplash.com/photo-1570125909232-eb263c188f7e?q=80&w=2071&auto=format&fit=crop" 
            alt="Luxury Interior" 
            fill 
            className="object-cover"
          />
        </div>
      </section>

      {/* Stats */}
      <section className="w-full bg-primary/5 py-24 border-y border-white/5">
        <div className="container px-6 mx-auto grid grid-cols-2 md:grid-cols-4 gap-12 text-center">
          <div>
            <span className="text-5xl font-black text-primary block mb-2">50k+</span>
            <span className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Happy Passengers</span>
          </div>
          <div>
            <span className="text-5xl font-black text-primary block mb-2">12</span>
            <span className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Major Cities</span>
          </div>
          <div>
            <span className="text-5xl font-black text-primary block mb-2">98%</span>
            <span className="text-xs font-bold uppercase tracking-widest text-muted-foreground">On-Time Arrival</span>
          </div>
          <div>
            <span className="text-5xl font-black text-primary block mb-2">24/7</span>
            <span className="text-xs font-bold uppercase tracking-widest text-muted-foreground">VIP Concierge</span>
          </div>
        </div>
      </section>
    </div>
  );
}
