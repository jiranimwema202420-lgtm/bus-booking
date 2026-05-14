"use client";

import { useEffect, useState } from "react";
import { dbService } from "@/services/db.service";
import { COLLECTIONS } from "@/lib/firebase/models";
import { Destination } from "@/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { 
  Plus, 
  Trash2, 
  Edit2, 
  Loader2, 
  Star, 
  MapPin, 
  Globe, 
  Image as ImageIcon, 
  CloudSun,
  Layout,
  Search,
  Eye,
  CheckCircle,
  XCircle,
  Save
} from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

type TabType = "basic" | "content" | "seo";

export default function ComprehensiveDestinationsPage() {
  const [destinations, setDestinations] = useState<Destination[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<TabType>("basic");
  const [isSaving, setIsSaving] = useState(false);
  
  const [formData, setFormData] = useState<Partial<Destination>>({
    name: "",
    slug: "",
    description: "",
    shortDescription: "",
    imageUrl: "",
    galleryImages: [],
    isPopular: false,
    status: "published",
    category: "city",
    weatherInfo: "",
    bestTimeToVisit: "",
    seoTitle: "",
    seoDescription: "",
  });

  const fetchDestinations = async () => {
    try {
      setIsLoading(true);
      const data = await dbService.getAll<Destination>(COLLECTIONS.DESTINATIONS);
      setDestinations(data.sort((a, b) => b.createdAt - a.createdAt));
    } catch (error) {
      console.error("Error fetching destinations:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchDestinations();
  }, []);

  const handleNameChange = (name: string) => {
    const slug = name.toLowerCase().replace(/ /g, "-").replace(/[^\w-]+/g, "");
    setFormData({ ...formData, name, slug });
  };

  const handleSave = async () => {
    if (!formData.name || !formData.slug || !formData.imageUrl) {
      toast.error("Please fill in required fields (Name, Slug, Image URL)");
      return;
    }

    setIsSaving(true);
    try {
      const payload = {
        ...formData,
        createdAt: Date.now(),
      } as Destination;

      await dbService.create(COLLECTIONS.DESTINATIONS, payload);
      toast.success("Destination saved successfully!");
      setFormData({
        name: "",
        slug: "",
        description: "",
        shortDescription: "",
        imageUrl: "",
        galleryImages: [],
        isPopular: false,
        status: "published",
        category: "city",
      });
      setActiveTab("basic");
      fetchDestinations();
    } catch (error) {
      console.error("Save error:", error);
      toast.error("Failed to save destination");
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this destination?")) return;
    try {
      await dbService.delete(COLLECTIONS.DESTINATIONS, id);
      toast.success("Destination deleted");
      fetchDestinations();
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
          <h1 className="text-3xl font-bold tracking-tighter">Comprehensive Destinations</h1>
          <p className="text-muted-foreground">Manage your travel network, SEO, and rich content.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-8">
        {/* Editor Form */}
        <Card className="glass border-white/10 xl:col-span-5 h-fit">
          <CardHeader className="border-b border-white/5 pb-0">
            <div className="flex gap-4 mb-4">
              {(["basic", "content", "seo"] as TabType[]).map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={cn(
                    "pb-2 text-sm font-bold uppercase tracking-wider transition-all border-b-2",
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
            {activeTab === "basic" && (
              <div className="space-y-4 animate-in slide-in-from-left-2 duration-300">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase text-muted-foreground">Location Name *</label>
                    <Input 
                      placeholder="e.g. Diani Beach" 
                      value={formData.name}
                      onChange={(e) => handleNameChange(e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase text-muted-foreground">URL Slug *</label>
                    <Input 
                      placeholder="diani-beach" 
                      value={formData.slug}
                      readOnly
                      className="bg-white/5"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase text-muted-foreground">Main Image URL *</label>
                  <div className="relative">
                    <ImageIcon className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                    <Input 
                      placeholder="https://images.unsplash.com/..." 
                      className="pl-9"
                      value={formData.imageUrl}
                      onChange={(e) => setFormData({...formData, imageUrl: e.target.value})}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase text-muted-foreground">Category</label>
                    <Select value={formData.category} onValueChange={(v: any) => setFormData({...formData, category: v})}>
                      <SelectTrigger className="bg-background/50 border-white/10">
                        <SelectValue placeholder="Select Category" />
                      </SelectTrigger>
                      <SelectContent className="bg-background/95 backdrop-blur-xl border-white/10">
                        <SelectItem value="coastal">Coastal / Beach</SelectItem>
                        <SelectItem value="upcountry">Upcountry</SelectItem>
                        <SelectItem value="city">Major City</SelectItem>
                        <SelectItem value="safari">Safari / Parks</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase text-muted-foreground">Status</label>
                    <Select value={formData.status} onValueChange={(v: any) => setFormData({...formData, status: v})}>
                      <SelectTrigger className="bg-background/50 border-white/10">
                        <SelectValue placeholder="Status" />
                      </SelectTrigger>
                      <SelectContent className="bg-background/95 backdrop-blur-xl border-white/10">
                        <SelectItem value="published">Published</SelectItem>
                        <SelectItem value="draft">Draft</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="flex items-center gap-2 py-2">
                  <input 
                    type="checkbox" 
                    id="isPopular" 
                    className="rounded border-white/10 bg-background/50 text-primary"
                    checked={formData.isPopular}
                    onChange={(e) => setFormData({...formData, isPopular: e.target.checked})}
                  />
                  <label htmlFor="isPopular" className="text-sm font-medium flex items-center gap-1.5">
                    <Star className="h-3.5 w-3.5 text-yellow-500 fill-yellow-500" />
                    Feature as Popular Destination
                  </label>
                </div>
              </div>
            )}

            {activeTab === "content" && (
              <div className="space-y-4 animate-in slide-in-from-left-2 duration-300">
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase text-muted-foreground">Short Description (Cards)</label>
                  <Input 
                    placeholder="Brief 1-liner..." 
                    value={formData.shortDescription}
                    onChange={(e) => setFormData({...formData, shortDescription: e.target.value})}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase text-muted-foreground">Detailed Content</label>
                  <Textarea 
                    placeholder="Describe the travel experience, attractions, and local culture..." 
                    className="min-h-[150px] bg-background/50 border-white/10"
                    value={formData.description}
                    onChange={(e) => setFormData({...formData, description: e.target.value})}
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase text-muted-foreground">Weather Info</label>
                    <Input 
                      placeholder="e.g. 24°C - 30°C Sunny" 
                      value={formData.weatherInfo}
                      onChange={(e) => setFormData({...formData, weatherInfo: e.target.value})}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase text-muted-foreground">Best Time to Visit</label>
                    <Input 
                      placeholder="e.g. Dec to March" 
                      value={formData.bestTimeToVisit}
                      onChange={(e) => setFormData({...formData, bestTimeToVisit: e.target.value})}
                    />
                  </div>
                </div>
              </div>
            )}

            {activeTab === "seo" && (
              <div className="space-y-4 animate-in slide-in-from-left-2 duration-300">
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase text-muted-foreground">SEO Meta Title</label>
                  <Input 
                    placeholder="LuxeBus - Luxury Travel to Diani" 
                    value={formData.seoTitle}
                    onChange={(e) => setFormData({...formData, seoTitle: e.target.value})}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase text-muted-foreground">SEO Meta Description</label>
                  <Textarea 
                    placeholder="SEO description for search engines..." 
                    className="min-h-[100px] bg-background/50 border-white/10"
                    value={formData.seoDescription}
                    onChange={(e) => setFormData({...formData, seoDescription: e.target.value})}
                  />
                </div>
                <div className="p-4 bg-primary/5 rounded-xl border border-primary/10">
                  <h4 className="text-xs font-bold uppercase text-primary mb-2 flex items-center gap-2">
                    <Search className="h-3 w-3" /> Search Preview
                  </h4>
                  <div className="text-blue-500 text-lg font-medium underline truncate">
                    {formData.seoTitle || formData.name || "Destination Title"}
                  </div>
                  <div className="text-green-600 text-sm truncate">
                    luxebus.com/destinations/{formData.slug || "slug"}
                  </div>
                  <div className="text-muted-foreground text-xs line-clamp-2 mt-1">
                    {formData.seoDescription || "No description provided."}
                  </div>
                </div>
              </div>
            )}

            <Button 
              className="w-full h-12 bg-primary text-primary-foreground font-bold text-lg mt-8 rounded-2xl shadow-lg shadow-primary/20 transition-all hover:scale-[1.02]"
              onClick={handleSave}
              disabled={isSaving}
            >
              {isSaving ? <Loader2 className="h-5 w-5 animate-spin mr-2" /> : <Save className="h-5 w-5 mr-2" />}
              Save Destination
            </Button>
          </CardContent>
        </Card>

        {/* Inventory List */}
        <div className="xl:col-span-7 space-y-6">
          <div className="flex gap-4 items-center bg-white/5 p-3 rounded-2xl border border-white/5">
            <Search className="h-4 w-4 text-muted-foreground ml-2" />
            <Input placeholder="Filter by name, category or status..." className="bg-transparent border-none focus-visible:ring-0" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {destinations.map((dest) => (
              <Card key={dest.id} className="glass border-white/5 overflow-hidden group hover:border-primary/30 transition-all duration-500">
                <div className="relative h-48">
                  <img 
                    src={dest.imageUrl} 
                    alt={dest.name} 
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" 
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                  <div className="absolute top-3 right-3 flex gap-2">
                    <div className={cn(
                      "px-2 py-1 rounded-full text-[10px] font-bold uppercase tracking-tighter shadow-xl",
                      dest.status === "published" ? "bg-green-500 text-white" : "bg-yellow-500 text-black"
                    )}>
                      {dest.status}
                    </div>
                  </div>
                  <div className="absolute bottom-3 left-4 right-4 flex justify-between items-end">
                    <div>
                      <h3 className="text-xl font-bold text-white flex items-center gap-2">
                        {dest.name}
                        {dest.isPopular && <Star className="h-4 w-4 text-yellow-500 fill-current" />}
                      </h3>
                      <div className="text-[10px] text-white/70 uppercase tracking-widest font-bold flex items-center gap-1">
                        <Globe className="h-3 w-3" /> {dest.category}
                      </div>
                    </div>
                    <div className="flex gap-1">
                      <Button variant="secondary" size="icon" className="h-8 w-8 rounded-full bg-white/10 backdrop-blur-md hover:bg-primary hover:text-white border-white/5">
                        <Edit2 className="h-3.5 w-3.5" />
                      </Button>
                      <Button 
                        variant="destructive" 
                        size="icon" 
                        className="h-8 w-8 rounded-full bg-red-500/20 backdrop-blur-md hover:bg-red-500 hover:text-white border-white/5"
                        onClick={() => handleDelete(dest.id)}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </div>
                </div>
                <CardContent className="p-4">
                  <p className="text-xs text-muted-foreground line-clamp-2 italic mb-3">
                    "{dest.shortDescription || "No short description provided."}"
                  </p>
                  <div className="flex items-center justify-between pt-3 border-t border-white/5">
                    <div className="flex items-center gap-3">
                      <div className="flex items-center gap-1 text-[10px] text-muted-foreground">
                        <CloudSun className="h-3 w-3" /> {dest.weatherInfo || "N/A"}
                      </div>
                    </div>
                    <div className="text-[10px] text-muted-foreground font-mono">
                      /{dest.slug}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
