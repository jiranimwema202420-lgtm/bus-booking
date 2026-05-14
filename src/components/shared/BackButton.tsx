"use client";

import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { cn } from "@/lib/utils";

interface BackButtonProps {
  href?: string;
  label?: string;
  className?: string;
}

export default function BackButton({ href, label = "Back", className }: BackButtonProps) {
  const router = useRouter();

  const handleBack = () => {
    if (href) {
      router.push(href);
    } else {
      router.back();
    }
  };

  return (
    <button 
      onClick={handleBack}
      className={cn(
        "group flex items-center gap-3 text-sm font-bold text-muted-foreground hover:text-primary transition-all mb-6",
        className
      )}
    >
      <div className="w-10 h-10 rounded-xl glass border-white/5 flex items-center justify-center group-hover:scale-110 group-hover:border-primary/20 transition-all">
        <ArrowLeft className="w-5 h-5" />
      </div>
      <span className="uppercase tracking-widest text-[10px]">{label}</span>
    </button>
  );
}
