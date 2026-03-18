"use client";

import { ShopItemCard } from "./ShopItemCard";
import { Spinner } from "@/components/ui/Spinner";
import type { ShopItem } from "@/types";

interface ShopGridProps {
  items: ShopItem[];
  loading: boolean;
}

export function ShopGrid({ items, loading }: ShopGridProps) {
  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Spinner size="lg" />
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="text-center py-20">
        <div className="text-5xl mb-4">🛍️</div>
        <p className="text-[#999]">No items found in this category</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
      {items.map((item) => (
        <ShopItemCard key={item.id} item={item} />
      ))}
    </div>
  );
}
