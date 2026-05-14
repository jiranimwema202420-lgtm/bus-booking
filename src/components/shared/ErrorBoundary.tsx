"use client";

import React, { Component, ErrorInfo, ReactNode } from "react";
import { AlertCircle, RefreshCcw, Home } from "lucide-react";
import { Button } from "@/components/ui/button";

interface Props {
  children?: ReactNode;
}

interface State {
  hasError: boolean;
  error?: Error;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("Uncaught error:", error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-background flex items-center justify-center p-6">
          <div className="max-w-md w-full glass border-white/5 rounded-[3rem] p-12 text-center space-y-8 animate-in fade-in zoom-in duration-700">
            <div className="w-24 h-24 bg-destructive/10 rounded-[2.5rem] flex items-center justify-center mx-auto relative">
              <AlertCircle className="w-12 h-12 text-destructive animate-pulse" />
              <div className="absolute inset-0 bg-destructive/20 rounded-[2.5rem] blur-2xl -z-10" />
            </div>
            
            <div className="space-y-4">
              <h1 className="text-4xl font-black tracking-tighter">System Interruption</h1>
              <p className="text-muted-foreground font-medium leading-relaxed">
                We've encountered an unexpected luxury detour. Our engineering team has been notified.
              </p>
            </div>

            {process.env.NODE_ENV === "development" && (
              <div className="p-4 bg-black/40 rounded-2xl text-left overflow-auto max-h-32 scrollbar-hide border border-white/5">
                <code className="text-[10px] text-destructive font-mono">
                  {this.state.error?.toString()}
                </code>
              </div>
            )}

            <div className="flex flex-col gap-3">
              <Button 
                onClick={() => window.location.reload()}
                className="h-14 rounded-2xl font-black uppercase tracking-widest text-xs shadow-xl shadow-primary/20 gap-2"
              >
                <RefreshCcw className="h-4 w-4" /> Attempt Recovery
              </Button>
              <Button 
                variant="ghost"
                onClick={() => window.location.href = "/"}
                className="h-14 rounded-2xl font-black uppercase tracking-widest text-xs hover:bg-white/5"
              >
                <Home className="h-4 w-4" /> Return Home
              </Button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
