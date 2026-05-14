"use client";

import { useEffect } from "react";
import { authService } from "@/services/auth.service";
import { useAuthStore } from "@/store/useAuthStore";

export default function AuthProvider({ children }: { children: React.ReactNode }) {
  const { user: currentStoreUser, setUser, setLoading } = useAuthStore();

  useEffect(() => {
    const unsubscribe = authService.onAuthStateChanged((user) => {
      // If we have a real Firebase user, always set it
      if (user) {
        if (process.env.NEXT_PUBLIC_SUPER_ADMIN_EMAIL === user.email) {
          user.role = "admin";
        }
        setUser(user);
        setLoading(false);
        return;
      }

      // If no Firebase user, but we have a guest in store, preserve it
      if (currentStoreUser?.isGuest) {
        setLoading(false);
        return;
      }

      // Otherwise, set to null (logged out)
      setUser(null);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [setUser, setLoading, currentStoreUser]);

  return <>{children}</>;
}
