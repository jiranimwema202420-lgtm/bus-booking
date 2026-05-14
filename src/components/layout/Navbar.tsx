"use client";

import { useState } from "react";
import Link from "next/link";
import { Button, buttonVariants } from "@/components/ui/button";
import { Menu, X, Shield } from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/store/useAuthStore";

import { isStaff } from "@/lib/permissions";
import { ThemeToggle } from "@/components/theme/ThemeToggle";

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const { user } = useAuthStore();
  const showStaffLink = isStaff(user?.role);

  return (
    <header className="sticky top-0 z-50 w-full glass border-b border-white/5">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Link href="/" className="text-2xl font-bold tracking-tighter text-primary">
            LUXE<span className="text-foreground">BUS</span>
          </Link>
        </div>
        
        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-8 text-sm font-medium">
          <Link href="/search" className="transition-colors hover:text-primary">Find a Trip</Link>
          <Link href="/destinations" className="transition-colors hover:text-primary">Destinations</Link>
          <Link href="/about" className="transition-colors hover:text-primary">The Experience</Link>
          {showStaffLink && (
            <Link href="/admin" className="text-primary font-bold flex items-center gap-1.5 hover:opacity-80 transition-all">
              <Shield className="h-4 w-4" /> Console
            </Link>
          )}
        </nav>

        <div className="flex items-center gap-4">
          <ThemeToggle />
          <Link href="/login" className="text-sm font-medium hidden md:block hover:text-primary transition-colors">
            {user ? "Dashboard" : "Sign In"}
          </Link>
          <Link href="/search" className={cn(buttonVariants({ className: "bg-primary text-primary-foreground hover:bg-primary/90 hidden sm:flex" }))}>
            Book Now
          </Link>
          
          {/* Mobile Menu Toggle */}
          <button 
            className="md:hidden p-2 text-foreground" 
            onClick={() => setIsOpen(!isOpen)}
          >
            {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Nav Overlay */}
      {isOpen && (
        <div className="md:hidden glass-card border-t border-white/5 animate-in slide-in-from-top duration-300">
          <nav className="flex flex-col p-4 gap-4 text-base font-medium">
            <Link href="/search" onClick={() => setIsOpen(false)} className="px-4 py-2 hover:bg-white/5 rounded-lg">Find a Trip</Link>
            <Link href="/destinations" onClick={() => setIsOpen(false)} className="px-4 py-2 hover:bg-white/5 rounded-lg">Destinations</Link>
            <Link href="/about" onClick={() => setIsOpen(false)} className="px-4 py-2 hover:bg-white/5 rounded-lg">The Experience</Link>
            {showStaffLink && (
              <Link href="/admin" onClick={() => setIsOpen(false)} className="px-4 py-2 text-primary font-bold bg-primary/10 rounded-lg flex items-center gap-2">
                <Shield className="h-4 w-4" /> Management Console
              </Link>
            )}
            <hr className="border-white/5 my-2" />
            <Link href="/login" onClick={() => setIsOpen(false)} className="px-4 py-2 hover:bg-white/5 rounded-lg">{user ? "Dashboard" : "Sign In"}</Link>
            <Link 
              href="/search" 
              onClick={() => setIsOpen(false)} 
              className={cn(buttonVariants({ className: "w-full bg-primary text-primary-foreground mt-2" }))}
            >
              Book Now
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}
