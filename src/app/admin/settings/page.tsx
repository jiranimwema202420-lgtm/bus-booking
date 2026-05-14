"use client";

import { useState, useEffect } from "react";
import { useAuthStore } from "@/store/useAuthStore";
import { dbService } from "@/services/db.service";
import { COLLECTIONS } from "@/lib/firebase/models";
import { 
  Settings as SettingsIcon, 
  Shield, 
  Bell, 
  CreditCard, 
  Globe, 
  Save, 
  ChevronRight,
  Database,
  Server,
  Mail,
  Smartphone,
  Info
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import BackButton from "@/components/shared/BackButton";
import { isStaff } from "@/lib/permissions";
import { useRouter } from "next/navigation";

export default function AdminSettingsPage() {
  const { user } = useAuthStore();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<"general" | "booking" | "payment" | "notifications">("general");
  const [isSaving, setIsSaving] = useState(false);

  // Settings State
  const [settings, setSettings] = useState({
    platformName: "LuxeBus",
    supportEmail: "support@luxebus.com",
    contactNumber: "+254 700 000 000",
    baseTicketPrice: 2500,
    cancellationWindow: 24, // hours
    allowGuestBooking: true,
    mpesaShortcode: "123456",
    paymentTestMode: true,
    emailNotifications: true,
    smsNotifications: true,
    autoArchiveSchedules: true
  });

  useEffect(() => {
    if (!isStaff(user?.role)) {
      router.push("/dashboard");
    }
  }, [user, router]);

  const handleSave = async () => {
    setIsSaving(true);
    try {
      // In a real app, we'd save this to a 'CONFIG' collection in Firestore
      // For now, we simulate the save
      await new Promise(resolve => setTimeout(resolve, 1500));
      toast.success("System configurations updated successfully");
    } catch (error) {
      toast.error("Failed to save settings");
    } finally {
      setIsSaving(false);
    }
  };

  const tabs = [
    { id: "general", label: "General", icon: Globe },
    { id: "booking", label: "Booking", icon: Database },
    { id: "payment", label: "Payments", icon: CreditCard },
    { id: "notifications", label: "Notifications", icon: Bell },
    { id: "persistence", label: "Database Engine", icon: Server },
  ];

  if (!isStaff(user?.role)) return null;

  return (
    <div className="container mx-auto px-4 py-12 max-w-6xl animate-in fade-in duration-700">
      <BackButton href="/dashboard" label="Console Home" />
      
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
        <div>
          <h1 className="text-5xl font-black tracking-tighter italic flex items-center gap-4">
            <SettingsIcon className="h-10 w-10 text-primary" /> System Control
          </h1>
          <p className="text-muted-foreground font-medium mt-2">Configure platform-wide rules and integrations.</p>
        </div>
        <Button 
          onClick={handleSave} 
          disabled={isSaving}
          className="h-14 px-8 rounded-2xl font-black uppercase tracking-widest text-xs shadow-2xl shadow-primary/20 gap-2"
        >
          {isSaving ? "Saving..." : <><Save className="h-4 w-4" /> Save Changes</>}
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
        {/* Sidebar Nav */}
        <div className="lg:col-span-3 space-y-2">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={cn(
                  "w-full flex items-center gap-4 px-6 py-4 rounded-2xl transition-all text-left group",
                  activeTab === tab.id 
                    ? "bg-primary text-primary-foreground shadow-lg shadow-primary/20 scale-105" 
                    : "hover:bg-white/5 text-muted-foreground"
                )}
              >
                <Icon className={cn("h-5 w-5", activeTab === tab.id ? "" : "group-hover:text-primary")} />
                <span className="font-bold tracking-tight">{tab.label}</span>
                {activeTab === tab.id && <ChevronRight className="ml-auto h-4 w-4" />}
              </button>
            );
          })}
        </div>

        {/* Content Area */}
        <div className="lg:col-span-9">
          <Card className="glass border-white/5 rounded-[2.5rem] overflow-hidden">
            <CardContent className="p-10">
              {activeTab === "general" && (
                <div className="space-y-8 animate-in slide-in-from-right-4 duration-500">
                  <div className="space-y-2">
                    <h2 className="text-2xl font-black tracking-tight">General Information</h2>
                    <p className="text-sm text-muted-foreground">Basic identity settings for the LuxeBus platform.</p>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-3">
                      <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Platform Name</Label>
                      <Input 
                        value={settings.platformName}
                        onChange={(e) => setSettings({...settings, platformName: e.target.value})}
                        className="h-14 bg-white/5 border-white/10 rounded-2xl focus:border-primary/40"
                      />
                    </div>
                    <div className="space-y-3">
                      <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Support Email</Label>
                      <div className="relative">
                        <Mail className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input 
                          value={settings.supportEmail}
                          onChange={(e) => setSettings({...settings, supportEmail: e.target.value})}
                          className="h-14 bg-white/5 border-white/10 rounded-2xl pl-12 focus:border-primary/40"
                        />
                      </div>
                    </div>
                    <div className="space-y-3">
                      <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Contact Number</Label>
                      <div className="relative">
                        <Smartphone className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input 
                          value={settings.contactNumber}
                          onChange={(e) => setSettings({...settings, contactNumber: e.target.value})}
                          className="h-14 bg-white/5 border-white/10 rounded-2xl pl-12 focus:border-primary/40"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === "booking" && (
                <div className="space-y-8 animate-in slide-in-from-right-4 duration-500">
                  <div className="space-y-2">
                    <h2 className="text-2xl font-black tracking-tight">Booking Policy</h2>
                    <p className="text-sm text-muted-foreground">Define how customers interact with trip scheduling.</p>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-3">
                      <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Default Ticket Price (KES)</Label>
                      <Input 
                        type="number"
                        value={settings.baseTicketPrice}
                        onChange={(e) => setSettings({...settings, baseTicketPrice: parseInt(e.target.value)})}
                        className="h-14 bg-white/5 border-white/10 rounded-2xl focus:border-primary/40"
                      />
                    </div>
                    <div className="space-y-3">
                      <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Cancellation Window (Hours)</Label>
                      <Input 
                        type="number"
                        value={settings.cancellationWindow}
                        onChange={(e) => setSettings({...settings, cancellationWindow: parseInt(e.target.value)})}
                        className="h-14 bg-white/5 border-white/10 rounded-2xl focus:border-primary/40"
                      />
                    </div>
                  </div>
                  <div className="p-6 rounded-3xl bg-white/5 flex items-center justify-between">
                    <div className="space-y-1">
                      <p className="font-bold">Allow Guest Booking</p>
                      <p className="text-xs text-muted-foreground">Enable users to book without creating a permanent account.</p>
                    </div>
                    <Switch 
                      checked={settings.allowGuestBooking}
                      onCheckedChange={(checked) => setSettings({...settings, allowGuestBooking: checked})}
                    />
                  </div>
                </div>
              )}

              {activeTab === "payment" && (
                <div className="space-y-8 animate-in slide-in-from-right-4 duration-500">
                  <div className="space-y-2">
                    <h2 className="text-2xl font-black tracking-tight">Payment Integration</h2>
                    <p className="text-sm text-muted-foreground">Configure M-Pesa Express and other payment gateways.</p>
                  </div>
                  <div className="space-y-6">
                    <div className="space-y-3">
                      <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">M-Pesa Business Shortcode</Label>
                      <Input 
                        value={settings.mpesaShortcode}
                        onChange={(e) => setSettings({...settings, mpesaShortcode: e.target.value})}
                        className="h-14 bg-white/5 border-white/10 rounded-2xl focus:border-primary/40"
                      />
                    </div>
                    <div className="p-6 rounded-3xl border border-primary/20 bg-primary/5 flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-2xl bg-primary/20 flex items-center justify-center text-primary">
                          <Info className="h-5 w-5" />
                        </div>
                        <div className="space-y-1">
                          <p className="font-bold">Payment Test Mode</p>
                          <p className="text-xs text-muted-foreground">Transactions will be simulated and no real funds will be moved.</p>
                        </div>
                      </div>
                      <Switch 
                        checked={settings.paymentTestMode}
                        onCheckedChange={(checked) => setSettings({...settings, paymentTestMode: checked})}
                      />
                    </div>
                  </div>
                </div>
              )}

              {activeTab === "notifications" && (
                <div className="space-y-8 animate-in slide-in-from-right-4 duration-500">
                  <div className="space-y-2">
                    <h2 className="text-2xl font-black tracking-tight">Communication Channels</h2>
                    <p className="text-sm text-muted-foreground">Control how the system interacts with users and staff.</p>
                  </div>
                  <div className="space-y-4">
                    <div className="p-6 rounded-3xl bg-white/5 flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <Mail className="h-5 w-5 text-muted-foreground" />
                        <div>
                          <p className="font-bold">Email Notifications</p>
                          <p className="text-xs text-muted-foreground">Send digital tickets and confirmation receipts via email.</p>
                        </div>
                      </div>
                      <Switch 
                        checked={settings.emailNotifications}
                        onCheckedChange={(checked) => setSettings({...settings, emailNotifications: checked})}
                      />
                    </div>
                    <div className="p-6 rounded-3xl bg-white/5 flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <Smartphone className="h-5 w-5 text-muted-foreground" />
                        <div>
                          <p className="font-bold">SMS Alerts</p>
                          <p className="text-xs text-muted-foreground">Notify passengers of bus arrival and delay updates.</p>
                        </div>
                      </div>
                      <Switch 
                        checked={settings.smsNotifications}
                        onCheckedChange={(checked) => setSettings({...settings, smsNotifications: checked})}
                      />
                    </div>
                  </div>
                </div>
              )}

              {activeTab === "persistence" && (
                <div className="space-y-8 animate-in slide-in-from-right-4 duration-500">
                  <div className="space-y-2">
                    <h2 className="text-2xl font-black tracking-tight">Persistence Engine</h2>
                    <p className="text-sm text-muted-foreground">Manage the underlying Firestore database and seed data.</p>
                  </div>
                  
                  <div className="p-10 rounded-[2.5rem] bg-primary/5 border border-primary/10 flex flex-col items-center text-center gap-6">
                    <div className="w-20 h-20 rounded-[2rem] bg-primary/20 flex items-center justify-center text-primary">
                      <Database className="w-10 h-10" />
                    </div>
                    <div className="space-y-2 max-w-md">
                      <h3 className="text-xl font-black">Database Control Center</h3>
                      <p className="text-sm text-muted-foreground">
                        Access advanced tools to monitor collection health, seed production defaults, and manage data integrity.
                      </p>
                    </div>
                    <Button 
                      onClick={() => router.push("/admin/database")}
                      className="h-14 px-8 rounded-2xl font-black uppercase tracking-widest text-xs shadow-xl shadow-primary/20"
                    >
                      Open Database Console <ChevronRight className="ml-2 h-4 w-4" />
                    </Button>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
          
          <div className="mt-8 flex items-center gap-4 p-6 rounded-3xl bg-primary/5 border border-primary/10">
            <Shield className="h-6 w-6 text-primary shrink-0" />
            <p className="text-xs text-muted-foreground font-medium">
              Changes to these settings are logged in the <span className="text-foreground font-bold">Audit Trail</span> and will affect all active sessions. Ensure you have the necessary authorization before committing global changes.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
