import { create } from "zustand";
import type { ShopItem, ItemCategory } from "@/types";

interface ShopState {
  items: ShopItem[];
  loading: boolean;
  activeCategory: ItemCategory | "ALL";
  setItems: (items: ShopItem[]) => void;
  setLoading: (loading: boolean) => void;
  setActiveCategory: (category: ItemCategory | "ALL") => void;
  fetchItems: () => Promise<void>;
}

export const useShopStore = create<ShopState>((set) => ({
  items: [],
  loading: false,
  activeCategory: "ALL",

  setItems: (items) => set({ items }),
  setLoading: (loading) => set({ loading }),
  setActiveCategory: (category) => set({ activeCategory: category }),

  fetchItems: async () => {
    set({ loading: true });
    try {
      const res = await fetch("/api/shop/items");
      if (res.ok) {
        const data = await res.json();
        set({ items: data });
      }
    } finally {
      set({ loading: false });
    }
  },
}));
