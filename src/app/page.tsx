"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useBookingStore } from "@/store/useBookingStore";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { CalendarIcon, MapPin, Users, Clock, Star, Loader2, ArrowRight } from "lucide-react";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { dbService } from "@/services/db.service";
import { COLLECTIONS } from "@/lib/firebase/models";
import { Destination } from "@/types";

export default function Home() {
  const router = useRouter();
  const { searchCriteria, setSearchCriteria } = useBookingStore();
  const [destinations, setDestinations] = useState<Destination[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const fetchHomeData = async () => {
      try {
        const dests = await dbService.getAll<Destination>(COLLECTIONS.DESTINATIONS);
        setDestinations(dests.filter(d => d.isPopular).slice(0, 3));
      } catch (e) {
        console.error(e);
      }
    };
    fetchHomeData();
  }, []);

  const handleSearch = () => {
    if (!searchCriteria.origin || !searchCriteria.destination || !searchCriteria.date) {
      alert("Please fill in all search fields");
      return;
    }
    setIsLoading(true);
    router.push("/search");
  };

  if (!mounted) return null; // Or a skeleton

  return (
    <div className="flex flex-col items-center overflow-x-hidden">
      {/* Hero Section */}
      <section className="relative w-full min-h-[500px] md:min-h-[700px] flex items-center justify-center overflow-hidden py-12 md:py-24">
        {/* Background Image with optimized overlay */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/80 via-black/40 to-background z-10" />
        <div 
          className="absolute inset-0 bg-cover bg-center bg-no-repeat scale-105 animate-in fade-in zoom-in duration-1000" 
          style={{ backgroundImage: 'url("https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?q=80&w=2069&auto=format&fit=crop")' }} 
        />
        
        <div className="relative z-20 container px-6 mx-auto flex flex-col items-center text-center">
          <span className="inline-block py-1.5 px-4 rounded-full bg-primary/20 border border-primary/30 text-primary text-xs md:text-sm font-semibold mb-8 animate-in slide-in-from-bottom-4 duration-500">
            PREMIUM TRANSPORT SERVICE
          </span>
          <h1 className="text-4xl md:text-6xl lg:text-8xl font-bold tracking-tight text-white mb-6 animate-in slide-in-from-bottom-6 duration-700">
            The New Standard in <span className="text-primary italic">Luxury</span> Travel
          </h1>
          <p className="text-base md:text-xl text-white/70 max-w-[650px] mb-12 animate-in slide-in-from-bottom-8 duration-900">
            Experience our premium 9-passenger minibuses. Unmatched comfort, reliability, and style for your next journey.
          </p>

          {/* Search Card */}
          <div className="w-full max-w-5xl glass-card rounded-3xl p-5 md:p-8 flex flex-col gap-6 animate-in fade-in slide-in-from-bottom-12 duration-1000 delay-300">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              
              <div className="flex flex-col gap-2 text-left group">
                <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground ml-1">Origin</label>
                <div className="relative transition-transform duration-200 group-focus-within:scale-[1.01]">
                  <MapPin className="absolute left-3 top-3.5 h-5 w-5 text-muted-foreground group-focus-within:text-primary transition-colors" />
                  <Input 
                    placeholder="Leaving from" 
                    className="pl-10 h-12 bg-background/40 border-white/5 focus-visible:ring-primary/40 focus-visible:bg-background/60" 
                    value={searchCriteria.origin}
                    onChange={(e) => setSearchCriteria({ origin: e.target.value })}
                  />
                </div>
              </div>

              <div className="flex flex-col gap-2 text-left group">
                <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground ml-1">Destination</label>
                <div className="relative transition-transform duration-200 group-focus-within:scale-[1.01]">
                  <MapPin className="absolute left-3 top-3.5 h-5 w-5 text-muted-foreground group-focus-within:text-primary transition-colors" />
                  <Input 
                    placeholder="Going to" 
                    className="pl-10 h-12 bg-background/40 border-white/5 focus-visible:ring-primary/40 focus-visible:bg-background/60" 
                    value={searchCriteria.destination}
                    onChange={(e) => setSearchCriteria({ destination: e.target.value })}
                  />
                </div>
              </div>

              <div className="flex flex-col gap-2 text-left group">
                <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground ml-1">Departure Date</label>
                <Popover>
                  <PopoverTrigger className={cn(
                    buttonVariants({ variant: "outline" }),
                    "h-12 w-full justify-start text-left font-normal bg-background/40 border-white/5 hover:bg-background/60 hover:text-foreground focus:ring-primary/40 transition-all pl-3",
                    !searchCriteria.date && "text-muted-foreground"
                  )}>
                    <CalendarIcon className="mr-2 h-5 w-5 text-muted-foreground" />
                    {searchCriteria.date ? format(searchCriteria.date, "PPP") : <span className="text-sm">Select date</span>}
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0 border-white/10 bg-background/95 backdrop-blur-2xl" align="start">
                    <Calendar 
                      mode="single" 
                      selected={searchCriteria.date || undefined}
                      onSelect={(date) => setSearchCriteria({ date: date || null })}
                      className="rounded-xl border border-white/5"
                    />
                  </PopoverContent>
                </Popover>
              </div>

              <div className="flex flex-col gap-2 text-left group">
                <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground ml-1">Passengers</label>
                <div className="relative transition-transform duration-200 group-focus-within:scale-[1.01]">
                  <Users className="absolute left-3 top-3.5 h-5 w-5 text-muted-foreground group-focus-within:text-primary transition-colors" />
                  <Input 
                    type="number" 
                    min={1} 
                    max={9} 
                    className="pl-10 h-12 bg-background/40 border-white/5 focus-visible:ring-primary/40 focus-visible:bg-background/60" 
                    value={searchCriteria.passengers}
                    onChange={(e) => setSearchCriteria({ passengers: parseInt(e.target.value) || 1 })}
                  />
                </div>
              </div>
            </div>

            <Button 
              className="w-full h-14 text-lg font-bold bg-primary text-primary-foreground hover:bg-primary/90 rounded-2xl shadow-lg shadow-primary/20 transition-all hover:scale-[1.01] active:scale-[0.99] mt-2 group"
              onClick={handleSearch}
              disabled={isLoading}
            >
              {isLoading ? (
                <Loader2 className="animate-spin h-6 w-6" />
              ) : (
                <span className="flex items-center gap-2">
                  Search Available Trips
                  <Clock className="h-5 w-5 group-hover:rotate-12 transition-transform" />
                </span>
              )}
            </Button>
          </div>
        </div>
      </section>

      {/* Popular Destinations Section */}
      {destinations.length > 0 && (
        <section className="w-full py-24 bg-background relative overflow-hidden">
          <div className="container mx-auto px-6">
            <div className="flex flex-col md:flex-row justify-between items-end mb-12 gap-4">
              <div className="max-w-2xl">
                <span className="text-primary font-bold tracking-widest text-xs uppercase">Get Inspired</span>
                <h2 className="text-3xl md:text-5xl font-bold tracking-tight mt-2">Popular Destinations</h2>
              </div>
              <Link href="/destinations" className="group flex items-center gap-2 text-primary font-bold hover:underline transition-all">
                View All Destinations <ArrowRight className="h-5 w-5 group-hover:translate-x-1 transition-transform" />
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {destinations.map((dest, i) => (
                <div 
                  key={dest.id}
                  className="group glass-card rounded-3xl overflow-hidden hover:-translate-y-2 transition-all duration-500 animate-in fade-in slide-in-from-bottom-8"
                  style={{ animationDelay: `${i * 150}ms` }}
                >
                  <div className="relative h-64 w-full overflow-hidden">
                    <img 
                      src={dest.imageUrl} 
                      alt={dest.name} 
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                    <div className="absolute bottom-4 left-4">
                      <h3 className="text-2xl font-bold text-white">{dest.name}</h3>
                    </div>
                  </div>
                  <div className="p-6">
                    <p className="text-muted-foreground text-sm line-clamp-2 mb-6">
                      {dest.description || "Experience luxury travel to this top-rated destination."}
                    </p>
                    <Link href={`/search?to=${dest.name}`}>
                      <Button className="w-full bg-primary/10 hover:bg-primary text-primary hover:text-primary-foreground border border-primary/20 rounded-xl transition-all">
                        Find Trips
                      </Button>
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Features Section */}
      <section className="w-full py-24 bg-background relative">
        <div className="absolute inset-0 bg-primary/5 [mask-image:radial-gradient(ellipse_at_center,transparent_20%,black)]" />
        
        <div className="container mx-auto px-6 relative z-10">
          <div className="text-center mb-20 max-w-3xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-700">
            <h2 className="text-3xl md:text-5xl font-bold tracking-tight mb-6">Why Choose LuxeBus?</h2>
            <p className="text-muted-foreground text-lg md:text-xl leading-relaxed">
              We redefined group travel with our state-of-the-art fleet designed exclusively for those who value comfort, privacy, and style.
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-12">
            {[
              { icon: Users, title: "Intimate Experience", desc: "Our 9-seater layout ensures ample space, privacy, and peace for every passenger without the crowding of traditional buses." },
              { icon: Clock, title: "Punctuality Guaranteed", desc: "We value your time. Our schedules are strictly maintained, and our dedicated routes avoid unnecessary delays." },
              { icon: Star, title: "VIP Amenities", desc: "Enjoy complimentary high-speed Wi-Fi, climate control, leather reclining seats, and personal charging ports." }
            ].map((feature, i) => (
              <div 
                key={i}
                className="glass-card p-10 rounded-3xl flex flex-col items-center text-center transition-all hover:-translate-y-2 hover:shadow-2xl hover:shadow-primary/10 duration-500 animate-in fade-in slide-in-from-bottom-8 duration-700"
                style={{ animationDelay: `${i * 150}ms` }}
              >
                <div className="w-20 h-20 rounded-2xl bg-primary/10 flex items-center justify-center mb-8 text-primary border border-primary/20 rotate-3 group-hover:rotate-0 transition-transform">
                  <feature.icon className="h-10 w-10" />
                </div>
                <h3 className="text-2xl font-bold mb-4">{feature.title}</h3>
                <p className="text-muted-foreground leading-relaxed text-lg">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
