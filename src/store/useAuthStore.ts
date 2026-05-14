import { create } from "zustand";
import { persist } from "zustand/middleware";
import { User } from "@/types";

interface AuthState {
  user: User | null;
  isLoading: boolean;
  setUser: (user: User | null) => void;
  setLoading: (isLoading: boolean) => void;
  loginAsGuest: (name: string, phone: string) => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      isLoading: true,
      setUser: (user) => set({ user }),
      setLoading: (isLoading) => set({ isLoading }),
      loginAsGuest: (name, phone) => set({ 
        user: {
          id: `guest_${Date.now()}`,
          email: `guest_${Date.now()}@luxebus.vip`,
          displayName: name,
          phoneNumber: phone,
          role: "customer",
          isGuest: true,
          createdAt: Date.now()
        }
      }),
    }),
    {
      name: "auth-storage",
    }
  )
);
