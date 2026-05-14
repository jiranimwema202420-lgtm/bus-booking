"use client";

import { useEffect, useState } from "react";
import { dbService } from "@/services/db.service";
import { COLLECTIONS } from "@/lib/firebase/models";
import { Route } from "@/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Map, Plus, Trash2, Edit2, Loader2, Save, X } from "lucide-react";

export default function RouteManagementPage() {
  const [routes, setRoutes] = useState<Route[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isEditing, setIsEditing] = useState<string | null>(null);
  const [newRoute, setNewRoute] = useState<Partial<Route>>({
    origin: "",
    destination: "",
    distance: 0,
    estimatedDurationMinutes: 0,
    basePrice: 0,
    stops: []
  });

  const fetchRoutes = async () => {
    try {
      setIsLoading(true);
      const data = await dbService.getAll<Route>(COLLECTIONS.ROUTES);
      setRoutes(data);
    } catch (error) {
      console.error("Error fetching routes:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchRoutes();
  }, []);

  const handleCreateRoute = async () => {
    if (!newRoute.origin || !newRoute.destination) return;
    setIsSaving(true);
    try {
      await dbService.create(COLLECTIONS.ROUTES, newRoute);
      setNewRoute({ origin: "", destination: "", distance: 0, estimatedDurationMinutes: 0, basePrice: 0, stops: [] });
      fetchRoutes();
    } catch (error) {
      console.error("Error creating route:", error);
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteRoute = async (id: string) => {
    if (!confirm("Are you sure you want to delete this route?")) return;
    try {
      await dbService.delete(COLLECTIONS.ROUTES, id);
      fetchRoutes();
    } catch (error) {
      console.error("Error deleting route:", error);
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
          <h1 className="text-3xl font-bold tracking-tighter">Route Management</h1>
          <p className="text-muted-foreground">Define your travel network and pricing.</p>
        </div>
        <div className="flex items-center gap-2 text-sm bg-primary/10 text-primary px-3 py-1 rounded-full border border-primary/20">
          <Map className="h-4 w-4" />
          {routes.length} Active Routes
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
        {/* Create Route Form */}
        <Card className="glass border-white/10 h-fit">
          <CardHeader>
            <CardTitle className="text-xl flex items-center gap-2">
              <Plus className="h-5 w-5 text-primary" /> Add New Route
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase text-muted-foreground">Origin</label>
              <Input 
                placeholder="e.g. Nairobi" 
                value={newRoute.origin} 
                onChange={(e) => setNewRoute({ ...newRoute, origin: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase text-muted-foreground">Destination</label>
              <Input 
                placeholder="e.g. Mombasa" 
                value={newRoute.destination} 
                onChange={(e) => setNewRoute({ ...newRoute, destination: e.target.value })}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase text-muted-foreground">Distance (KM)</label>
                <Input 
                  type="number" 
                  value={newRoute.distance} 
                  onChange={(e) => setNewRoute({ ...newRoute, distance: parseInt(e.target.value) || 0 })}
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase text-muted-foreground">Duration (Min)</label>
                <Input 
                  type="number" 
                  value={newRoute.estimatedDurationMinutes} 
                  onChange={(e) => setNewRoute({ ...newRoute, estimatedDurationMinutes: parseInt(e.target.value) || 0 })}
                />
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase text-muted-foreground">Base Price (KES)</label>
              <Input 
                type="number" 
                value={newRoute.basePrice} 
                onChange={(e) => setNewRoute({ ...newRoute, basePrice: parseInt(e.target.value) || 0 })}
              />
            </div>
            <Button 
              className="w-full bg-primary text-primary-foreground mt-2" 
              onClick={handleCreateRoute}
              disabled={isSaving}
            >
              {isSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : "Save Route"}
            </Button>
          </CardContent>
        </Card>

        {/* Routes Table */}
        <div className="xl:col-span-2 glass-card rounded-2xl overflow-hidden">
          <Table>
            <TableHeader className="bg-white/5">
              <TableRow className="border-white/5">
                <TableHead>Route</TableHead>
                <TableHead>Specs</TableHead>
                <TableHead>Base Price</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {routes.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={4} className="text-center py-12 text-muted-foreground">
                    No routes defined yet.
                  </TableCell>
                </TableRow>
              ) : (
                routes.map((route) => (
                  <TableRow key={route.id} className="border-white/5 hover:bg-white/5 transition-colors">
                    <TableCell>
                      <div className="font-bold text-lg">{route.origin} → {route.destination}</div>
                      <div className="text-xs text-muted-foreground">ID: {route.id}</div>
                    </TableCell>
                    <TableCell>
                      <div className="text-sm font-medium">{route.distance} KM</div>
                      <div className="text-xs text-muted-foreground">~{Math.floor(route.estimatedDurationMinutes/60)}h {route.estimatedDurationMinutes%60}m</div>
                    </TableCell>
                    <TableCell>
                      <div className="font-bold text-primary">KES {route.basePrice.toLocaleString()}</div>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-primary">
                          <Edit2 className="h-4 w-4" />
                        </Button>
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          className="h-8 w-8 text-muted-foreground hover:text-destructive"
                          onClick={() => handleDeleteRoute(route.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </div>
    </div>
  );
}
