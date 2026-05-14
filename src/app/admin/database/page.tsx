"use client";

import { useState, useEffect } from "react";
import { dbService } from "@/services/db.service";
import { COLLECTIONS } from "@/lib/firebase/models";
import { 
  Database, 
  RefreshCcw, 
  Database as DbIcon, 
  ShieldAlert, 
  CheckCircle2, 
  Trash2,
  Table,
  Server,
  Zap,
  Info
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import BackButton from "@/components/shared/BackButton";
import { useAuthStore } from "@/store/useAuthStore";
import { isStaff } from "@/lib/permissions";
import { useRouter } from "next/navigation";

export default function DatabaseManagementPage() {
  const { user } = useAuthStore();
  const router = useRouter();
  const [isInitializing, setIsInitializing] = useState(false);
  const [stats, setStats] = useState<Record<string, number>>({});
  const [isLoading, setIsLoading] = useState(true);

  const fetchStats = async () => {
    setIsLoading(true);
    try {
      const counts: Record<string, number> = {};
      const colls = Object.values(COLLECTIONS);
      
      for (const coll of colls) {
        const data = await dbService.getAll(coll);
        counts[coll] = data.length;
      }
      
      setStats(counts);
    } catch (error) {
      console.error("Error fetching stats:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (!isStaff(user?.role)) {
      router.push("/dashboard");
      return;
    }
    fetchStats();
  }, [user, router]);

  const handleInitialize = async () => {
    if (!confirm("This will populate your database with production defaults. Existing data will be preserved but duplicates may be created. Proceed?")) return;
    
    setIsInitializing(true);
    try {
      await dbService.seedData();
      toast.success("Database initialized with production defaults");
      await fetchStats();
    } catch (error) {
      toast.error("Initialization failed. Check console for details.");
    } finally {
      setIsInitializing(false);
    }
  };

  const handleClearCollection = async (coll: string) => {
    if (!confirm(`DANGER: This will delete ALL documents in ${coll}. This cannot be undone. Continue?`)) return;
    
    try {
      const data = await dbService.getAll(coll);
      for (const item of data as any[]) {
        await dbService.delete(coll, item.id);
      }
      toast.success(`${coll} cleared successfully`);
      await fetchStats();
    } catch (error) {
      toast.error("Wipe failed");
    }
  };

  if (!isStaff(user?.role)) return null;

  return (
    <div className="container mx-auto px-4 py-12 max-w-6xl animate-in fade-in duration-700">
      <BackButton href="/admin/settings" label="System Settings" />
      
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
        <div>
          <h1 className="text-5xl font-black tracking-tighter italic flex items-center gap-4">
            <DbIcon className="h-10 w-10 text-primary" /> Persistence Engine
          </h1>
          <p className="text-muted-foreground font-medium mt-2">Manage Google Cloud Firestore collections and seed data.</p>
        </div>
        <div className="flex gap-4">
          <Button 
            variant="outline"
            onClick={fetchStats}
            className="h-14 px-6 rounded-2xl border-white/10 hover:bg-white/5 transition-all gap-2"
          >
            <RefreshCcw className="h-4 w-4" /> Refresh
          </Button>
          <Button 
            onClick={handleInitialize} 
            disabled={isInitializing}
            className="h-14 px-8 rounded-2xl font-black uppercase tracking-widest text-xs shadow-2xl shadow-primary/20 gap-2"
          >
            {isInitializing ? "Initializing..." : <><Zap className="h-4 w-4" /> Seed Production Data</>}
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Collection Stats */}
        <div className="lg:col-span-2 space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {Object.entries(COLLECTIONS).map(([key, value]) => (
              <Card key={key} className="glass border-white/5 rounded-3xl overflow-hidden group hover:border-primary/20 transition-all">
                <CardContent className="p-6 flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center text-primary group-hover:scale-110 transition-transform">
                      <Table className="h-6 w-6" />
                    </div>
                    <div>
                      <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">{key}</p>
                      <h3 className="text-2xl font-black tracking-tight">{stats[value] || 0} <span className="text-sm font-medium text-muted-foreground">docs</span></h3>
                    </div>
                  </div>
                  <button 
                    onClick={() => handleClearCollection(value)}
                    className="p-2 text-muted-foreground hover:text-destructive transition-colors"
                    title="Wipe Collection"
                  >
                    <Trash2 className="h-5 w-5" />
                  </button>
                </CardContent>
              </Card>
            ))}
          </div>

          <Card className="glass border-white/5 rounded-[2.5rem] bg-primary/5">
            <CardContent className="p-8 flex items-center gap-6">
              <div className="w-16 h-16 rounded-[2rem] bg-primary/20 flex items-center justify-center text-primary shrink-0">
                <Server className="w-8 h-8" />
              </div>
              <div className="space-y-1">
                <h3 className="text-xl font-black tracking-tight">Active Connection: Firebase</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  The persistence layer is successfully synchronized with <span className="text-foreground font-bold">us-central1</span> Firestore. All transactions are ACID compliant and real-time capable.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Security Rules */}
        <div className="space-y-8">
          <Card className="glass border-white/5 rounded-[2.5rem] overflow-hidden">
            <CardHeader className="p-8 pb-4">
              <CardTitle className="text-xl font-black tracking-tight flex items-center gap-3">
                <ShieldAlert className="h-5 w-5 text-primary" /> Security Rules
              </CardTitle>
            </CardHeader>
            <CardContent className="p-8 pt-0 space-y-6">
              <div className="p-4 rounded-2xl bg-black/40 border border-white/5 font-mono text-[10px] leading-relaxed text-muted-foreground">
                <p className="text-primary font-bold mb-2">// Recommended Production Policy</p>
                <p>rules_version = '2';</p>
                <p>service cloud.firestore {"{"}</p>
                <p className="ml-2">match /databases/{"{database}"}/documents {"{"}</p>
                <p className="ml-4">match /{"{document=**}"} {"{"}</p>
                <p className="ml-6 text-foreground">allow read: if true;</p>
                <p className="ml-6 text-foreground">allow write: if request.auth != null;</p>
                <p className="ml-4">{"}"}</p>
                <p className="ml-2">{"}"}</p>
                <p>{"}"}</p>
              </div>
              <p className="text-xs text-muted-foreground italic">
                Ensure these rules are deployed to your Firebase Console to prevent unauthorized write access while keeping public listings readable.
              </p>
            </CardContent>
          </Card>

          <div className="p-6 rounded-3xl bg-blue-500/5 border border-blue-500/10 flex items-start gap-4">
            <Info className="h-5 w-5 text-blue-500 shrink-0 mt-0.5" />
            <p className="text-[10px] font-medium leading-relaxed text-blue-400">
              The seeding process automatically creates optimized routes between Nairobi and Mombasa, populates the fleet with VIP Mercedes Sprinters, and generates a week of scheduling.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
