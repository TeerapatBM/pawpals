"use client";

import { useEffect } from "react";
import { useInventoryStore } from "@/stores/useInventoryStore";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Spinner } from "@/components/ui/Spinner";
import { formatPrice } from "@/lib/utils";

export default function InventoryPage() {
  const { purchases, loading, fetchInventory } = useInventoryStore();

  useEffect(() => {
    fetchInventory();
  }, [fetchInventory]);

  return (
    <div className="max-w-5xl mx-auto px-4 py-6">
      <div className="mb-6">
        <h1 className="font-hand text-5xl font-bold mb-2">Your Inventory</h1>
        <p className="text-[#888]">All your purchased items. Equip them in Customize!</p>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <Spinner size="lg" />
        </div>
      ) : purchases.length === 0 ? (
        <div className="text-center py-20">
          <div className="text-5xl mb-4">🎒</div>
          <p className="text-[#999] mb-2">Your inventory is empty</p>
          <p className="text-[#bbb] text-sm">Visit the Shop to buy some cool skins!</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {purchases.map((purchase) => (
            <Card key={purchase.id}>
              <div className="w-full aspect-square bg-[#F5EDE4] sketch-border-sm mb-3 flex items-center justify-center">
                {purchase.item.imageUrl ? (
                  <img src={purchase.item.imageUrl} alt={purchase.item.name} className="w-3/4 h-3/4 object-contain" />
                ) : (
                  <span className="text-4xl">
                    {purchase.item.category === "HAT" ? "🎩" : purchase.item.category === "SHIRT" ? "👕" : "👔"}
                  </span>
                )}
              </div>
              <div className="flex items-center justify-between mb-1">
                <h3 className="font-bold text-[#2D2D2D] text-sm">{purchase.item.name}</h3>
                <Badge rarity={purchase.item.rarity} />
              </div>
              <p className="text-[#999] text-xs">
                Purchased for {formatPrice(purchase.pricePaidInCents)}
              </p>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
