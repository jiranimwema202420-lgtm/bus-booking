"use client";

import { useState, useEffect } from "react";
import { dbService } from "@/services/db.service";
import { COLLECTIONS } from "@/lib/firebase/models";
import { Vehicle } from "@/types";
import { 
  Bus, 
  Plus, 
  Trash2, 
  Settings, 
  CheckCircle2, 
  AlertTriangle, 
  XCircle, 
  Loader2, 
  ShieldCheck, 
  Wifi, 
  Wind, 
  Zap,
  LayoutGrid,
  List as ListIcon,
  Wrench,
  Info
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

export default function FleetManagementPage() {
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [activeTab, setActiveTab] = useState<"specs" | "features" | "status">("specs");
  
  const [formData, setFormData] = useState<Partial<Vehicle>>({
    plateNumber: "",
    model: "Mercedes Sprinter VIP",
    capacity: 9,
    status: "active",
    features: ["AC", "WiFi"],
    operatorId: "internal",
  });

  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    // Real-time subscription
    const unsubscribe = dbService.subscribe<Vehicle>(COLLECTIONS.VEHICLES, (data) => {
      setVehicles(data);
      setIsLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const handleSave = async () => {
    if (!formData.plateNumber || !formData.model) {
      toast.error("Plate number and model are required");
      return;
    }

    setIsSaving(true);
    try {
      await dbService.create(COLLECTIONS.VEHICLES, formData);
      toast.success("Vehicle added to fleet!");
      setFormData({
        plateNumber: "",
        model: "Mercedes Sprinter VIP",
        capacity: 9,
        status: "active",
        features: ["AC", "WiFi"],
        operatorId: "internal",
      });
      setActiveTab("specs");
    } catch (error) {
      toast.error("Failed to add vehicle");
    } finally {
      setIsSaving(false);
    }
  };

  const toggleFeature = (feature: string) => {
    const current = formData.features || [];
    if (current.includes(feature)) {
      setFormData({ ...formData, features: current.filter(f => f !== feature) });
    } else {
      setFormData({ ...formData, features: [...current, feature] });
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Remove this vehicle from the fleet?")) return;
    try {
      await dbService.delete(COLLECTIONS.VEHICLES, id);
      toast.success("Vehicle removed");
    } catch (error) {
      toast.error("Delete failed");
    }
  };

  if (isLoading) {
    return (
      <div className="flex h-[80vh] w-full items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="p-8 space-y-8 animate-in fade-in duration-700">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tighter">Fleet Management</h1>
          <p className="text-muted-foreground">Manage your luxury minibuses and their maintenance status.</p>
        </div>
        <div className="flex gap-2 bg-white/5 p-1 rounded-xl border border-white/5">
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={() => setViewMode("grid")}
            className={cn("rounded-lg", viewMode === "grid" && "bg-primary text-primary-foreground shadow-lg")}
          >
            <LayoutGrid className="h-4 w-4" />
          </Button>
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={() => setViewMode("list")}
            className={cn("rounded-lg", viewMode === "list" && "bg-primary text-primary-foreground shadow-lg")}
          >
            <ListIcon className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-8">
        {/* Editor */}
        <Card className="glass border-white/10 xl:col-span-4 h-fit sticky top-8">
          <CardHeader className="border-b border-white/5 pb-0">
            <div className="flex gap-4 mb-4">
              {(["specs", "features", "status"] as const).map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={cn(
                    "pb-2 text-xs font-bold uppercase tracking-widest transition-all border-b-2",
                    activeTab === tab 
                      ? "border-primary text-primary" 
                      : "border-transparent text-muted-foreground hover:text-foreground"
                  )}
                >
                  {tab}
                </button>
              ))}
            </div>
          </CardHeader>
          <CardContent className="p-6">
            {activeTab === "specs" && (
              <div className="space-y-4 animate-in slide-in-from-left-2 duration-300">
                <div className="space-y-2">
                  <Label className="text-[10px] font-bold uppercase text-muted-foreground">Plate Number</Label>
                  <Input 
                    placeholder="e.g. KDD 123A" 
                    value={formData.plateNumber}
                    onChange={(e) => setFormData({ ...formData, plateNumber: e.target.value.toUpperCase() })}
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] font-bold uppercase text-muted-foreground">Vehicle Model</Label>
                  <Select value={formData.model} onValueChange={(v) => setFormData({ ...formData, model: v })}>
                    <SelectTrigger className="bg-background/50">
                      <SelectValue placeholder="Select model" />
                    </SelectTrigger>
                    <SelectContent className="glass-card border-white/10">
                      <SelectItem value="Mercedes Sprinter VIP">Mercedes Sprinter VIP</SelectItem>
                      <SelectItem value="Toyota Hiace Executive">Toyota Hiace Executive</SelectItem>
                      <SelectItem value="Volkswagen Crafter">Volkswagen Crafter</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] font-bold uppercase text-muted-foreground">Seating Capacity</Label>
                  <Input 
                    type="number" 
                    value={formData.capacity}
                    onChange={(e) => setFormData({ ...formData, capacity: parseInt(e.target.value) })}
                  />
                </div>
              </div>
            )}

            {activeTab === "features" && (
              <div className="grid grid-cols-2 gap-3 animate-in slide-in-from-left-2 duration-300">
                {[
                  { id: "AC", icon: Wind, label: "Air Conditioning" },
                  { id: "WiFi", icon: Wifi, label: "High-Speed WiFi" },
                  { id: "USB", icon: Zap, label: "Charging Ports" },
                  { id: "VIP", icon: ShieldCheck, label: "Leather Seats" },
                  { id: "Entertainment", icon: Info, label: "Entertainment" },
                ].map((feature) => (
                  <button
                    key={feature.id}
                    onClick={() => toggleFeature(feature.id)}
                    className={cn(
                      "flex flex-col items-center justify-center p-3 rounded-xl border transition-all gap-2",
                      formData.features?.includes(feature.id)
                        ? "bg-primary/20 border-primary/50 text-primary"
                        : "bg-white/5 border-white/5 text-muted-foreground hover:bg-white/10"
                    )}
                  >
                    <feature.icon className="h-5 w-5" />
                    <span className="text-[10px] font-bold uppercase">{feature.label}</span>
                  </button>
                ))}
              </div>
            )}

            {activeTab === "status" && (
              <div className="space-y-4 animate-in slide-in-from-left-2 duration-300">
                <div className="space-y-2">
                  <Label className="text-[10px] font-bold uppercase text-muted-foreground">Operational Status</Label>
                  <div className="grid grid-cols-1 gap-2">
                    {[
                      { id: "active", icon: CheckCircle2, label: "Active & Ready", color: "text-green-500" },
                      { id: "maintenance", icon: Wrench, label: "In Maintenance", color: "text-yellow-500" },
                      { id: "inactive", icon: XCircle, label: "Inactive / Out of Service", color: "text-red-500" },
                    ].map((s) => (
                      <button
                        key={s.id}
                        onClick={() => setFormData({ ...formData, status: s.id as any })}
                        className={cn(
                          "flex items-center gap-3 p-3 rounded-xl border transition-all text-sm font-medium",
                          formData.status === s.id
                            ? "bg-white/10 border-white/20 ring-1 ring-primary"
                            : "bg-transparent border-white/5 opacity-60 hover:opacity-100"
                        )}
                      >
                        <s.icon className={cn("h-4 w-4", s.color)} />
                        {s.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            <Button 
              className="w-full h-12 bg-primary text-primary-foreground font-bold mt-8 rounded-2xl shadow-lg shadow-primary/20 transition-all hover:scale-[1.02]"
              onClick={handleSave}
              disabled={isSaving}
            >
              {isSaving ? <Loader2 className="h-5 w-5 animate-spin mr-2" /> : <Plus className="h-5 w-5 mr-2" />}
              Add to Fleet
            </Button>
          </CardContent>
        </Card>

        {/* Fleet List */}
        <div className="xl:col-span-8">
          {viewMode === "grid" ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {vehicles.map((v) => (
                <Card key={v.id} className="glass border-white/5 group hover:border-primary/30 transition-all duration-500">
                  <CardContent className="p-6">
                    <div className="flex justify-between items-start mb-6">
                      <div className="flex items-center gap-3">
                        <div className="p-3 rounded-2xl bg-primary/10 text-primary">
                          <Bus className="h-6 w-6" />
                        </div>
                        <div>
                          <h3 className="text-xl font-black tracking-tight">{v.plateNumber}</h3>
                          <p className="text-xs text-muted-foreground font-medium uppercase tracking-widest">{v.model}</p>
                        </div>
                      </div>
                      <div className={cn(
                        "px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-tighter",
                        v.status === "active" ? "bg-green-500/10 text-green-500 border border-green-500/20" :
                        v.status === "maintenance" ? "bg-yellow-500/10 text-yellow-500 border border-yellow-500/20" :
                        "bg-red-500/10 text-red-500 border border-red-500/20"
                      )}>
                        {v.status}
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-4 mb-6">
                      <div className="bg-white/5 p-3 rounded-xl text-center">
                        <span className="block text-[10px] font-bold text-muted-foreground uppercase mb-1">Capacity</span>
                        <span className="text-lg font-bold">{v.capacity}</span>
                      </div>
                      <div className="bg-white/5 p-3 rounded-xl text-center col-span-2 flex items-center justify-center gap-2">
                        {v.features.slice(0, 3).map((f) => (
                          <div key={f} className="p-1.5 rounded-lg bg-primary/5 text-primary" title={f}>
                            {f === "WiFi" && <Wifi className="h-3.5 w-3.5" />}
                            {f === "AC" && <Wind className="h-3.5 w-3.5" />}
                            {f === "USB" && <Zap className="h-3.5 w-3.5" />}
                            {f === "VIP" && <ShieldCheck className="h-3.5 w-3.5" />}
                          </div>
                        ))}
                        {v.features.length > 3 && <span className="text-[10px] font-bold">+{v.features.length - 3}</span>}
                      </div>
                    </div>

                    <div className="flex gap-2">
                      <Button variant="secondary" className="flex-1 rounded-xl bg-white/5 hover:bg-white/10 text-xs font-bold uppercase tracking-wider">
                        Edit
                      </Button>
                      <Button 
                        variant="destructive" 
                        size="icon" 
                        className="rounded-xl bg-red-500/10 hover:bg-red-500 text-red-500 hover:text-white border-none transition-all"
                        onClick={() => handleDelete(v.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <div className="glass border-white/5 rounded-3xl overflow-hidden">
              <Table>
                <TableHeader className="bg-white/5">
                  <TableRow className="border-white/10 hover:bg-transparent">
                    <TableHead className="font-bold">Vehicle</TableHead>
                    <TableHead className="font-bold">Capacity</TableHead>
                    <TableHead className="font-bold">Status</TableHead>
                    <TableHead className="font-bold">Features</TableHead>
                    <TableHead className="text-right font-bold">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {vehicles.map((v) => (
                    <TableRow key={v.id} className="border-white/10 hover:bg-white/5 group">
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <Bus className="h-4 w-4 text-primary" />
                          <div>
                            <p className="font-bold">{v.plateNumber}</p>
                            <p className="text-[10px] text-muted-foreground uppercase">{v.model}</p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="font-medium">{v.capacity} Seats</TableCell>
                      <TableCell>
                        <span className={cn(
                          "px-2 py-0.5 rounded text-[10px] font-bold uppercase",
                          v.status === "active" ? "text-green-500 bg-green-500/10" : "text-yellow-500 bg-yellow-500/10"
                        )}>
                          {v.status}
                        </span>
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground">{v.features.join(", ")}</TableCell>
                      <TableCell className="text-right">
                        <Button variant="ghost" size="icon" onClick={() => handleDelete(v.id)} className="h-8 w-8 text-muted-foreground hover:text-red-500">
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
