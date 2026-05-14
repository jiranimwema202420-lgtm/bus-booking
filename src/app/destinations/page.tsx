"use client";

import { useEffect, useState } from "react";
import { dbService } from "@/services/db.service";
import { COLLECTIONS } from "@/lib/firebase/models";
import { Destination } from "@/types";
import { Button } from "@/components/ui/button";
import { MapPin, ArrowRight, Loader2, Star } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";

export default function DestinationsPage() {
  const [destinations, setDestinations] = useState<Destination[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchDestinations = async () => {
      try {
        const data = await dbService.getAll<Destination>(COLLECTIONS.DESTINATIONS);
        setDestinations(data);
      } catch (error) {
        console.error("Error fetching destinations:", error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchDestinations();
  }, []);

  if (isLoading) {
    return (
      <div className="flex h-[80vh] w-full items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <section className="relative py-20 overflow-hidden">
        <div className="absolute inset-0 bg-primary/5 [mask-image:radial-gradient(ellipse_at_center,transparent_20%,black)]" />
        <div className="container mx-auto px-6 relative z-10 text-center">
          <h1 className="text-4xl md:text-6xl font-bold tracking-tighter mb-6">Explore Our <span className="text-primary">Destinations</span></h1>
          <p className="text-muted-foreground text-lg md:text-xl max-w-2xl mx-auto">
            Discover the most beautiful locations across the country, all accessible with our premium luxury minibuses.
          </p>
        </div>
      </section>

      {/* Grid */}
      <section className="container mx-auto px-6 pb-24">
        {destinations.length === 0 ? (
          <div className="text-center py-20 glass-card rounded-3xl">
            <MapPin className="h-12 w-12 text-muted-foreground mx-auto mb-4 opacity-20" />
            <p className="text-muted-foreground text-lg">No destinations available at the moment. Check back soon!</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {destinations.map((dest, i) => (
              <div 
                key={dest.id}
                className="group relative flex flex-col glass-card rounded-3xl overflow-hidden hover:-translate-y-2 transition-all duration-500 animate-in fade-in slide-in-from-bottom-8"
                style={{ animationDelay: `${i * 100}ms` }}
              >
                {/* Image Wrap */}
                <div className="relative h-72 w-full overflow-hidden">
                  <img 
                    src={dest.imageUrl} 
                    alt={dest.name} 
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-60" />
                  
                  {dest.isPopular && (
                    <div className="absolute top-4 left-4 flex items-center gap-1.5 bg-primary/90 backdrop-blur-md text-primary-foreground px-3 py-1 rounded-full text-xs font-bold shadow-lg">
                      <Star className="h-3 w-3 fill-current" />
                      POPULAR
                    </div>
                  )}
                </div>

                {/* Content */}
                <div className="p-6 flex flex-col flex-1">
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="text-2xl font-bold flex items-center gap-2">
                      <MapPin className="h-5 w-5 text-primary" />
                      {dest.name}
                    </h3>
                    <span className="text-[10px] font-bold uppercase tracking-widest text-primary/60 bg-primary/5 px-2 py-1 rounded">
                      {dest.category}
                    </span>
                  </div>
                  <p className="text-muted-foreground text-sm leading-relaxed mb-6 line-clamp-3">
                    {dest.shortDescription || dest.description || "Travel in style to this beautiful location. Our premium fleet ensures a comfortable journey from start to finish."}
                  </p>
                  
                  <div className="mt-auto pt-4 border-t border-white/5 flex items-center justify-between">
                    <div className="flex flex-col">
                      <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">
                        Starts from
                      </span>
                      <span className="text-primary font-black text-lg">KES 2,500</span>
                    </div>
                    <Link href={`/search?to=${dest.name}`}>
                      <Button className="group/btn bg-primary/10 hover:bg-primary text-primary hover:text-primary-foreground rounded-xl transition-all font-bold">
                        Book Now
                        <ArrowRight className="ml-2 h-4 w-4 group-hover/btn:translate-x-1 transition-transform" />
                      </Button>
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
