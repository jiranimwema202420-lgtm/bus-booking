"use client";

import OperatorGuard from "@/components/auth/OperatorGuard";
import { useAuthStore } from "@/store/useAuthStore";
import { LayoutDashboard, Bus, ClipboardList, LogOut, User as UserIcon } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import { authService } from "@/services/auth.service";

export default function OperatorLayout({ children }: { children: React.ReactNode }) {
  const { user } = useAuthStore();
  const pathname = usePathname();
  const router = useRouter();

  const handleSignOut = async () => {
    await authService.signOut();
    router.push("/");
  };

  const navItems = [
    { label: "Dashboard", href: "/operator", icon: LayoutDashboard },
    { label: "My Trips", href: "/operator/trips", icon: Bus },
  ];

  return (
    <OperatorGuard>
      <div className="flex min-h-screen bg-background">
        {/* Sidebar */}
        <aside className="hidden lg:flex w-64 flex-col border-r border-white/10 glass">
          <div className="p-6">
            <Link href="/operator" className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
                <Bus className="h-5 w-5 text-primary-foreground" />
              </div>
              <span className="font-bold text-xl tracking-tighter">LUXE<span className="text-primary">DRIVE</span></span>
            </Link>
          </div>

          <div className="flex-1 px-4 space-y-2 py-4">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 px-3 py-2 rounded-lg transition-colors font-medium",
                  pathname === item.href
                    ? "bg-primary/10 text-primary"
                    : "text-muted-foreground hover:bg-white/5 hover:text-foreground"
                )}
              >
                <item.icon className="h-5 w-5" />
                {item.label}
              </Link>
            ))}
          </div>

          <div className="p-4 border-t border-white/10">
            <div className="flex items-center gap-3 px-3 py-3 rounded-xl bg-white/5 mb-4">
              <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center font-bold text-primary uppercase">
                {user?.displayName?.substring(0, 2) || user?.email?.substring(0, 2)}
              </div>
              <div className="flex-1 overflow-hidden">
                <p className="text-sm font-semibold truncate">{user?.displayName || "Operator"}</p>
                <p className="text-[10px] text-muted-foreground truncate uppercase font-bold tracking-widest">{user?.role}</p>
              </div>
            </div>
            <button 
              onClick={handleSignOut}
              className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-destructive hover:bg-destructive/10 transition-colors"
            >
              <LogOut className="h-5 w-5" />
              <span className="font-medium">Sign Out</span>
            </button>
          </div>
        </aside>

        {/* Main Content */}
        <div className="flex-1 flex flex-col min-w-0">
          {/* Header Mobile */}
          <header className="lg:hidden flex items-center justify-between p-4 border-b border-white/10 glass sticky top-0 z-50">
            <Link href="/operator" className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-md bg-primary flex items-center justify-center">
                <Bus className="h-4 w-4 text-primary-foreground" />
              </div>
              <span className="font-bold text-lg tracking-tighter italic">LUXE</span>
            </Link>
            <div className="flex gap-4">
              {navItems.map((item) => (
                <Link key={item.href} href={item.href} className={cn(pathname === item.href ? "text-primary" : "text-muted-foreground")}>
                  <item.icon className="h-6 w-6" />
                </Link>
              ))}
              <button onClick={handleSignOut} className="text-destructive">
                <LogOut className="h-6 w-6" />
              </button>
            </div>
          </header>

          <main className="flex-1 p-4 md:p-8 lg:p-12 overflow-y-auto">
            {children}
          </main>
        </div>
      </div>
    </OperatorGuard>
  );
}
