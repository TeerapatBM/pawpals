import { create } from "zustand";
import type { Purchase } from "@/types";

interface InventoryState {
  purchases: Purchase[];
  loading: boolean;
  setPurchases: (purchases: Purchase[]) => void;
  setLoading: (loading: boolean) => void;
  fetchInventory: () => Promise<void>;
}

export const useInventoryStore = create<InventoryState>((set) => ({
  purchases: [],
  loading: false,

  setPurchases: (purchases) => set({ purchases }),
  setLoading: (loading) => set({ loading }),

  fetchInventory: async () => {
    set({ loading: true });
    try {
      const res = await fetch("/api/inventory");
      if (res.ok) {
        const data = await res.json();
        set({ purchases: data });
      }
    } finally {
      set({ loading: false });
    }
  },
}));
