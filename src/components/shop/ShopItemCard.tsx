"use client";

import { useState } from "react";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { formatPrice } from "@/lib/utils";
import type { ShopItem } from "@/types";

interface ShopItemCardProps {
  item: ShopItem;
}

export function ShopItemCard({ item }: ShopItemCardProps) {
  const [loading, setLoading] = useState(false);

  const handleBuy = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/shop/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ itemId: item.id }),
      });

      if (!res.ok) {
        const data = await res.json();
        alert(data.error || "Failed to start checkout");
        return;
      }

      const { url } = await res.json();
      if (url) {
        window.location.href = url;
      }
    } catch {
      alert("Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="flex flex-col">
      {/* Item image */}
      <div className="w-full aspect-square bg-[#F5EDE4] sketch-border-sm mb-3 flex items-center justify-center overflow-hidden">
        {item.imageUrl ? (
          <img src={item.imageUrl} alt={item.name} className="w-3/4 h-3/4 object-contain" />
        ) : (
          <span className="text-4xl">
            {item.category === "HAT" ? "🎩" : item.category === "SHIRT" ? "👕" : "👔"}
          </span>
        )}
      </div>

      {/* Item info */}
      <div className="flex-1">
        <div className="flex items-center justify-between mb-1">
          <h3 className="font-bold text-[#2D2D2D] text-sm">{item.name}</h3>
          <Badge rarity={item.rarity} />
        </div>
        {item.description && (
          <p className="text-[#999] text-xs mb-3">{item.description}</p>
        )}
      </div>

      {/* Price + Buy button */}
      <div className="flex items-center justify-between mt-auto pt-3 border-t-2 border-[#e8ddd4]">
        <span className="font-bold text-amber-600">{formatPrice(item.priceInCents)}</span>
        {item.owned ? (
          <span className="text-green-600 text-sm font-bold">Owned</span>
        ) : (
          <Button size="sm" onClick={handleBuy} loading={loading}>
            Buy
          </Button>
        )}
      </div>
    </Card>
  );
}
