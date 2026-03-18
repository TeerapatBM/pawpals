"use client";

import { Suspense, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { useShopStore } from "@/stores/useShopStore";
import { CategoryFilter } from "@/components/shop/CategoryFilter";
import { ShopGrid } from "@/components/shop/ShopGrid";

function ShopContent() {
  const searchParams = useSearchParams();
  const purchased = searchParams.get("purchased");
  const { items, loading, activeCategory, setActiveCategory, fetchItems } = useShopStore();

  useEffect(() => {
    fetchItems();
  }, [fetchItems]);

  const filteredItems =
    activeCategory === "ALL"
      ? items
      : items.filter((item) => item.category === activeCategory);

  return (
    <div className="max-w-5xl mx-auto px-4 py-6">
      {/* Success banner */}
      {purchased && (
        <div className="sketch-border-sm bg-green-50 !border-green-500 px-4 py-3 mb-6 text-green-700 text-sm font-medium">
          Purchase successful! Check your inventory to equip your new item.
        </div>
      )}

      {/* Header */}
      <div className="mb-6">
        <h1 className="font-hand text-5xl font-bold mb-2">Skin Shop</h1>
        <p className="text-[#888]">Customize your character with unique accessories!</p>
      </div>

      {/* Category filter */}
      <div className="mb-6">
        <CategoryFilter active={activeCategory} onChange={setActiveCategory} />
      </div>

      {/* Items grid */}
      <ShopGrid items={filteredItems} loading={loading} />
    </div>
  );
}

export default function ShopPage() {
  return (
    <Suspense>
      <ShopContent />
    </Suspense>
  );
}
