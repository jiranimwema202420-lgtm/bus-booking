"use client";

import { Wifi, Wind, Zap, ShieldCheck, Monitor, Coffee, Tablet } from "lucide-react";
import Image from "next/image";

export default function FleetPage() {
  const features = [
    { icon: <Wifi className="h-6 w-6" />, title: "Gigabit WiFi", desc: "Stay connected throughout your journey." },
    { icon: <Wind className="h-6 w-6" />, title: "Individual Climate", desc: "Personalized AC for every passenger." },
    { icon: <Zap className="h-6 w-6" />, title: "USB-C Charging", desc: "Fast charge your devices at every seat." },
    { icon: <ShieldCheck className="h-6 w-6" />, title: "Safety Tech", desc: "Real-time tracking and collision sensors." },
    { icon: <Monitor className="h-6 w-6" />, title: "Entertainment", desc: "Individual tablets with premium content." },
    { icon: <Coffee className="h-6 w-6" />, title: "Complimentary", desc: "Chilled water and premium snacks." }
  ];

  return (
    <div className="flex flex-col items-center">
      <section className="container px-6 pt-24 pb-12 mx-auto text-center">
        <span className="text-primary font-bold tracking-widest uppercase text-sm mb-4 block">The Fleet</span>
        <h1 className="text-5xl md:text-8xl font-black tracking-tighter mb-6">MERCEDES SPRINTER <span className="text-primary italic">VIP</span></h1>
        <p className="text-muted-foreground max-w-2xl mx-auto text-lg font-medium">Exclusively operating the world's most comfortable 9-passenger luxury configuration.</p>
      </section>

      <section className="container px-6 py-24 mx-auto">
        <div className="relative w-full aspect-[21/9] rounded-[3rem] overflow-hidden border border-white/10 shadow-2xl">
          <Image 
            src="https://images.unsplash.com/photo-1570125909232-eb263c188f7e?q=80&w=2071&auto=format&fit=crop" 
            alt="Sprinter Interior" 
            fill 
            className="object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
          <div className="absolute bottom-12 left-12">
            <span className="bg-primary px-4 py-2 rounded-xl text-xs font-black uppercase tracking-widest text-primary-foreground">Interior Excellence</span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-24">
          {features.map((f, i) => (
            <div key={i} className="glass-card p-10 rounded-[2rem] border-white/5 hover:border-primary/30 transition-all group">
              <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center text-primary mb-6 group-hover:scale-110 transition-transform">
                {f.icon}
              </div>
              <h3 className="text-xl font-bold mb-2">{f.title}</h3>
              <p className="text-muted-foreground text-sm leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="container px-6 py-24 mx-auto grid grid-cols-1 lg:grid-cols-2 gap-16 items-center border-t border-white/5">
        <div className="space-y-8">
          <h2 className="text-4xl md:text-6xl font-black tracking-tighter leading-none">Designed for <br/> <span className="text-primary">Elegance.</span></h2>
          <p className="text-muted-foreground text-lg leading-relaxed">
            Our Sprinters aren't off-the-shelf. Every vehicle in the LuxeBus fleet undergoes a bespoke interior conversion featuring ultra-wide Nappa leather captain chairs, noise-canceling cabin materials, and integrated workstation desks.
          </p>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div className="aspect-[3/4] rounded-3xl overflow-hidden relative border border-white/5">
            <Image src="https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?q=80&w=2069&auto=format&fit=crop" fill alt="Fleet 1" className="object-cover" />
          </div>
          <div className="aspect-[3/4] rounded-3xl overflow-hidden relative mt-8 border border-white/5">
            <Image src="https://images.unsplash.com/photo-1570125909232-eb263c188f7e?q=80&w=2071&auto=format&fit=crop" fill alt="Fleet 2" className="object-cover" />
          </div>
        </div>
      </section>
    </div>
  );
}
