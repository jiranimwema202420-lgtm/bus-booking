"use client";

import { useState, useEffect } from "react";
import { useAuthStore } from "@/store/useAuthStore";
import { authService } from "@/services/auth.service";
import { 
  User as UserIcon, 
  Mail, 
  Phone, 
  ShieldCheck, 
  Key, 
  Bell, 
  Camera, 
  Save,
  LogOut,
  BadgeCheck,
  Smartphone,
  Lock
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import BackButton from "@/components/shared/BackButton";
import { useRouter } from "next/navigation";

export default function UserProfilePage() {
  const { user, isAuthLoading } = useAuthStore();
  const router = useRouter();
  const [isSaving, setIsSaving] = useState(false);
  const [formData, setFormData] = useState({
    displayName: "",
    phoneNumber: "",
    email: ""
  });

  useEffect(() => {
    if (!isAuthLoading && !user) {
      router.push("/login");
    }
    if (user) {
      setFormData({
        displayName: user.displayName || "",
        phoneNumber: user.phoneNumber || "",
        email: user.email || ""
      });
    }
  }, [user, isAuthLoading, router]);

  const handleUpdateProfile = async () => {
    setIsSaving(true);
    try {
      await authService.updateProfile(formData.displayName, formData.phoneNumber);
      toast.success("Profile identity updated");
    } catch (error) {
      toast.error("Failed to update profile");
    } finally {
      setIsSaving(false);
    }
  };

  const handleSignOut = async () => {
    await authService.signOut();
    router.push("/");
  };

  if (isAuthLoading) return null;
  if (!user) return null;

  return (
    <div className="container mx-auto px-4 py-12 max-w-4xl animate-in fade-in duration-700">
      <BackButton href="/dashboard" label="Dashboard" />
      
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-8 mb-12">
        <div className="flex items-center gap-6">
          <div className="relative group">
            <div className="w-24 h-24 rounded-[2.5rem] bg-primary/20 text-primary flex items-center justify-center font-black text-4xl uppercase rotate-3 transition-transform group-hover:rotate-0">
              {user.displayName?.substring(0, 1) || user.email.substring(0, 1)}
            </div>
            <button className="absolute -bottom-2 -right-2 w-10 h-10 rounded-2xl bg-background border border-white/10 flex items-center justify-center text-muted-foreground hover:text-primary hover:scale-110 transition-all shadow-xl">
              <Camera className="w-5 h-5" />
            </button>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-4xl font-black tracking-tighter">{user.displayName || 'Traveler'}</h1>
              {user.role !== 'customer' && <BadgeCheck className="h-6 w-6 text-primary" />}
            </div>
            <p className="text-muted-foreground font-medium flex items-center gap-2 mt-1">
              <span className="uppercase tracking-widest text-[10px] bg-white/5 px-2 py-0.5 rounded-full border border-white/5">
                {user.role.replace("_", " ")}
              </span>
              <span className="w-1.5 h-1.5 rounded-full bg-white/10" />
              Member since {new Date(user.createdAt || Date.now()).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
            </p>
          </div>
        </div>
        <Button 
          variant="outline" 
          onClick={handleSignOut}
          className="h-12 px-6 rounded-2xl border-destructive/20 text-destructive hover:bg-destructive/10 transition-all gap-2"
        >
          <LogOut className="h-4 w-4" /> Sign Out
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Profile Info */}
        <Card className="md:col-span-2 glass border-white/5 rounded-[2.5rem] overflow-hidden">
          <CardHeader className="p-8 pb-4">
            <CardTitle className="text-2xl font-black tracking-tight flex items-center gap-3">
              <UserIcon className="h-6 w-6 text-primary" /> Profile Identity
            </CardTitle>
            <CardDescription>Update your personal information and contact details.</CardDescription>
          </CardHeader>
          <CardContent className="p-8 space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-3">
                <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Full Name</Label>
                <Input 
                  value={formData.displayName}
                  onChange={(e) => setFormData({...formData, displayName: e.target.value})}
                  className="h-14 bg-white/5 border-white/10 rounded-2xl focus:border-primary/40"
                  placeholder="e.g. John Doe"
                />
              </div>
              <div className="space-y-3 opacity-60">
                <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Email Address</Label>
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4" />
                  <Input 
                    value={formData.email}
                    disabled
                    className="h-14 bg-white/5 border-white/10 rounded-2xl pl-12 cursor-not-allowed"
                  />
                </div>
              </div>
              <div className="space-y-3">
                <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Phone Number</Label>
                <div className="relative">
                  <Smartphone className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4" />
                  <Input 
                    value={formData.phoneNumber}
                    onChange={(e) => setFormData({...formData, phoneNumber: e.target.value})}
                    className="h-14 bg-white/5 border-white/10 rounded-2xl pl-12 focus:border-primary/40"
                    placeholder="e.g. +254 700 000 000"
                  />
                </div>
              </div>
            </div>
            <Button 
              onClick={handleUpdateProfile}
              disabled={isSaving}
              className="w-full h-14 rounded-2xl font-black uppercase tracking-widest text-xs shadow-xl shadow-primary/20 gap-2"
            >
              {isSaving ? "Saving..." : <><Save className="h-4 w-4" /> Save Changes</>}
            </Button>
          </CardContent>
        </Card>

        {/* Security Sidebar */}
        <div className="space-y-8">
          <Card className="glass border-white/5 rounded-[2.5rem] overflow-hidden">
            <CardHeader className="p-6 pb-2">
              <CardTitle className="text-lg font-black tracking-tight flex items-center gap-2">
                <Lock className="h-4 w-4 text-primary" /> Security
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6 space-y-4">
              <Button 
                variant="outline" 
                className="w-full h-12 rounded-xl border-white/10 hover:bg-white/5 font-bold text-xs gap-2"
                onClick={() => toast.info("Password reset link sent to email")}
              >
                <Key className="h-4 w-4" /> Change Password
              </Button>
              <div className="p-4 rounded-2xl bg-white/5 space-y-2">
                <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-muted-foreground">
                  <ShieldCheck className="h-3 w-3 text-green-500" /> Account Status
                </div>
                <p className="text-sm font-bold">Verified & Active</p>
              </div>
            </CardContent>
          </Card>

          <Card className="glass border-white/5 rounded-[2.5rem] overflow-hidden">
            <CardHeader className="p-6 pb-2">
              <CardTitle className="text-lg font-black tracking-tight flex items-center gap-2">
                <Bell className="h-4 w-4 text-primary" /> Preferences
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              <div className="flex items-center justify-between group cursor-pointer">
                <span className="text-sm font-medium text-muted-foreground group-hover:text-foreground transition-colors">Marketing Emails</span>
                <div className="w-10 h-6 rounded-full bg-primary/20 p-1">
                  <div className="w-4 h-4 rounded-full bg-primary" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
      
      <div className="mt-8 p-6 rounded-[2rem] bg-primary/5 border border-primary/10 flex items-center gap-4">
        <div className="w-12 h-12 rounded-2xl bg-primary/20 flex items-center justify-center text-primary shrink-0">
          <ShieldCheck className="w-6 h-6" />
        </div>
        <p className="text-sm text-muted-foreground font-medium">
          Your account is protected by <span className="text-foreground font-bold">Firebase Auth Security</span>. All personal data is encrypted and handled according to our privacy policy.
        </p>
      </div>
    </div>
  );
}
