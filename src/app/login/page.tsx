"use client";

import { useState } from "react";
import { authService } from "@/services/auth.service";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Mail, Lock, User as UserIcon, Phone, ArrowRight, Zap, Loader2 } from "lucide-react";
import { useAuthStore } from "@/store/useAuthStore";
import { cn } from "@/lib/utils";

export default function LoginPage() {
  const router = useRouter();
  const loginAsGuest = useAuthStore(state => state.loginAsGuest);
  
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [guestName, setGuestName] = useState("");
  const [guestPhone, setGuestPhone] = useState("");
  const [isGuestMode, setIsGuestMode] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleGoogleSignIn = async () => {
    try {
      setIsLoading(true);
      await authService.signInWithGoogle();
      router.push("/dashboard");
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleEmailSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    // Real implementation would use authService.signInWithEmailAndPassword
    setTimeout(() => {
      setIsLoading(false);
      router.push("/dashboard");
    }, 1500);
  };

  const handleGuestSignIn = (e: React.FormEvent) => {
    e.preventDefault();
    if (!guestName || !guestPhone) return;
    
    setIsLoading(true);
    setTimeout(() => {
      loginAsGuest(guestName, guestPhone);
      setIsLoading(false);
      router.push("/"); // Back to home or search
    }, 1000);
  };

  return (
    <div className="container flex items-center justify-center min-h-[calc(100vh-16rem)] py-12">
      <div className="w-full max-w-md glass-card p-8 rounded-2xl">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold tracking-tighter mb-2">Welcome Back</h1>
          <p className="text-muted-foreground">Sign in to manage your luxury trips</p>
        </div>

        <div className="flex gap-2 p-1 bg-white/5 rounded-2xl mb-8 border border-white/5 no-print">
          <button 
            onClick={() => setIsGuestMode(false)}
            className={cn(
              "flex-1 h-10 rounded-xl text-xs font-black uppercase tracking-widest transition-all",
              !isGuestMode ? "bg-primary text-primary-foreground shadow-lg" : "text-muted-foreground hover:bg-white/5"
            )}
          >
            Registered
          </button>
          <button 
            onClick={() => setIsGuestMode(true)}
            className={cn(
              "flex-1 h-10 rounded-xl text-xs font-black uppercase tracking-widest transition-all",
              isGuestMode ? "bg-primary text-primary-foreground shadow-lg" : "text-muted-foreground hover:bg-white/5"
            )}
          >
            Guest Login
          </button>
        </div>

        {!isGuestMode ? (
          <>
            <Button 
              variant="outline" 
              className="w-full h-14 rounded-2xl bg-white/5 border-white/10 hover:bg-white/10 mb-8 font-bold text-xs uppercase tracking-widest"
              onClick={handleGoogleSignIn}
              disabled={isLoading}
            >
              <svg className="mr-3 h-4 w-4" aria-hidden="true" focusable="false" data-prefix="fab" data-icon="google" role="img" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 488 512">
                <path fill="currentColor" d="M488 261.8C488 403.3 391.1 504 248 504 110.8 504 0 393.2 0 256S110.8 8 248 8c66.8 0 123 24.5 166.3 64.9l-67.5 64.9C258.5 52.6 94.3 116.6 94.3 256c0 86.5 69.1 156.6 153.7 156.6 98.2 0 135-70.4 140.8-106.9H248v-85.3h236.1c2.3 12.7 3.9 24.9 3.9 41.4z"></path>
              </svg>
              Continue with Google
            </Button>

            <div className="relative mb-8">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t border-white/5" />
              </div>
              <div className="relative flex justify-center text-[10px] uppercase font-black tracking-[0.2em]">
                <span className="bg-background px-4 text-muted-foreground">Secure Email Access</span>
              </div>
            </div>

            <form onSubmit={handleEmailSignIn} className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="email" className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Email Address</Label>
                <div className="relative group">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground group-focus-within:text-primary transition-colors" />
                  <Input 
                    id="email" 
                    type="email" 
                    placeholder="name@example.com" 
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="pl-12 h-14 bg-white/5 border-white/10 rounded-2xl focus:border-primary/40 transition-all font-bold"
                    required
                  />
                </div>
              </div>
              
              <div className="space-y-2">
                <div className="flex items-center justify-between mb-1">
                  <Label htmlFor="password" className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Secure Password</Label>
                  <Link href="/forgot-password" className="text-[10px] font-black uppercase tracking-widest text-primary hover:underline">
                    Recovery?
                  </Link>
                </div>
                <div className="relative group">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground group-focus-within:text-primary transition-colors" />
                  <Input 
                    id="password" 
                    type="password" 
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="pl-12 h-14 bg-white/5 border-white/10 rounded-2xl focus:border-primary/40 transition-all font-bold"
                    required
                  />
                </div>
              </div>

              <Button type="submit" className="w-full h-16 rounded-[1.5rem] font-black uppercase tracking-[0.2em] text-xs shadow-xl shadow-primary/20 mt-4" disabled={isLoading}>
                {isLoading ? <Loader2 className="h-5 w-5 animate-spin" /> : "Authenticate Access"}
              </Button>
            </form>
          </>
        ) : (
          <form onSubmit={handleGuestSignIn} className="space-y-6 animate-in slide-in-from-right-4 duration-500">
            <div className="space-y-2">
              <Label htmlFor="guestName" className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Full Name</Label>
              <div className="relative group">
                <UserIcon className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground group-focus-within:text-primary transition-colors" />
                <Input 
                  id="guestName" 
                  placeholder="e.g. John Doe" 
                  value={guestName}
                  onChange={(e) => setGuestName(e.target.value)}
                  className="pl-12 h-14 bg-white/5 border-white/10 rounded-2xl focus:border-primary/40 transition-all font-bold"
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="guestPhone" className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Phone Number</Label>
              <div className="relative group">
                <Phone className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground group-focus-within:text-primary transition-colors" />
                <Input 
                  id="guestPhone" 
                  type="tel"
                  placeholder="e.g. 0700 000 000" 
                  value={guestPhone}
                  onChange={(e) => setGuestPhone(e.target.value)}
                  className="pl-12 h-14 bg-white/5 border-white/10 rounded-2xl focus:border-primary/40 transition-all font-bold"
                  required
                />
              </div>
            </div>

            <div className="p-6 bg-primary/5 rounded-3xl border border-primary/10 space-y-3">
              <div className="flex items-center gap-3 text-primary">
                <Zap className="h-4 w-4" />
                <p className="text-[10px] font-black uppercase tracking-widest">Instant Journey Mode</p>
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed font-medium">
                Skip registration and proceed directly to booking. You can create an account later to save your trip history.
              </p>
            </div>

            <Button type="submit" className="w-full h-16 rounded-[1.5rem] font-black uppercase tracking-[0.2em] text-xs shadow-xl shadow-primary/20 mt-4" disabled={isLoading}>
              {isLoading ? <Loader2 className="h-5 w-5 animate-spin" /> : (
                <span className="flex items-center gap-2">
                  Continue as Guest <ArrowRight className="h-4 w-4" />
                </span>
              )}
            </Button>
          </form>
        )}

        <div className="mt-10 text-center text-[10px] text-muted-foreground font-bold uppercase tracking-[0.2em]">
          {!isGuestMode ? (
            <>
              New to LuxeBus?{" "}
              <Link href="/register" className="text-primary hover:underline transition-all">
                Create Account
              </Link>
            </>
          ) : (
            <button onClick={() => setIsGuestMode(false)} className="text-primary hover:underline transition-all uppercase">
              Back to Secure Login
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
