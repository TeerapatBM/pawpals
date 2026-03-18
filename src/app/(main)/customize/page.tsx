"use client";

import { useEffect, useState, useCallback } from "react";
import { useSession } from "next-auth/react";
import { CharacterViewer } from "@/components/character/CharacterViewer";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Spinner } from "@/components/ui/Spinner";
import type { Character, Purchase, ItemCategory } from "@/types";

export default function CustomizePage() {
  const { data: session } = useSession();
  const [character, setCharacter] = useState<Character | null>(null);
  const [inventory, setInventory] = useState<Purchase[]>([]);
  const [loading, setLoading] = useState(true);
  const [equipping, setEquipping] = useState<string | null>(null);
  const [activeSlot, setActiveSlot] = useState<ItemCategory>("HAT");

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [charRes, invRes] = await Promise.all([
        fetch("/api/characters"),
        fetch("/api/inventory"),
      ]);
      if (charRes.ok) setCharacter(await charRes.json());
      if (invRes.ok) setInventory(await invRes.json());
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (session?.user) fetchData();
  }, [session, fetchData]);

  const handleEquip = async (itemId: string, slot: ItemCategory) => {
    setEquipping(itemId);
    try {
      const res = await fetch("/api/characters/equip", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ itemId, slot, action: "equip" }),
      });
      if (res.ok) {
        setCharacter(await res.json());
      }
    } finally {
      setEquipping(null);
    }
  };

  const handleUnequip = async (slot: ItemCategory) => {
    try {
      const res = await fetch("/api/characters/equip", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ itemId: "none", slot, action: "unequip" }),
      });
      if (res.ok) {
        setCharacter(await res.json());
      }
    } catch {
      // ignore
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[80vh]">
        <Spinner size="lg" />
      </div>
    );
  }

  if (!character) {
    return (
      <div className="text-center py-20">
        <p className="text-gray-500">Character not found</p>
      </div>
    );
  }

  const slotItems = inventory.filter((p) => p.item.category === activeSlot);
  const equippedId =
    activeSlot === "HAT"
      ? character.equippedHatId
      : activeSlot === "SHIRT"
      ? character.equippedShirtId
      : character.equippedOutfitId;

  const slots: { value: ItemCategory; label: string; icon: string }[] = [
    { value: "HAT", label: "Hats", icon: "🎩" },
    { value: "SHIRT", label: "Shirts", icon: "👕" },
    { value: "OUTFIT", label: "Outfits", icon: "👔" },
  ];

  return (
    <div className="max-w-5xl mx-auto px-4 py-6">
      <h1 className="font-hand text-5xl font-bold mb-6">Customize Character</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Character Preview */}
        <div className="flex flex-col items-center">
          <div className="sticky top-20">
            <CharacterViewer
              characterType={character.type}
              equippedHat={character.equippedHat?.imageUrl}
              equippedShirt={character.equippedShirt?.imageUrl}
              equippedOutfit={character.equippedOutfit?.imageUrl}
              size="lg"
            />
            <p className="text-center mt-4 text-[#888] text-sm font-hand text-lg">
              {character.type === "DOG" ? "🐕 Dog" : "🐈 Cat"} Character
            </p>

            {/* Current equipment summary */}
            <div className="mt-4 space-y-2 w-full max-w-xs">
              {slots.map((slot) => {
                const equipped =
                  slot.value === "HAT"
                    ? character.equippedHat
                    : slot.value === "SHIRT"
                    ? character.equippedShirt
                    : character.equippedOutfit;
                return (
                  <div
                    key={slot.value}
                    className="flex items-center justify-between sketch-border-sm bg-white px-3 py-2"
                  >
                    <span className="text-sm text-[#666] font-medium">
                      {slot.icon} {slot.label}
                    </span>
                    {equipped ? (
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold">{equipped.name}</span>
                        <button
                          onClick={() => handleUnequip(slot.value)}
                          className="text-xs text-red-500 hover:text-red-600 font-bold"
                        >
                          Remove
                        </button>
                      </div>
                    ) : (
                      <span className="text-sm text-[#ccc]">None</span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Item Selection */}
        <div>
          {/* Slot tabs */}
          <div className="flex gap-2 mb-4">
            {slots.map((slot) => (
              <button
                key={slot.value}
                onClick={() => setActiveSlot(slot.value)}
                className={`flex items-center gap-2 px-4 py-2 text-sm font-bold transition-all sketch-border-sm ${
                  activeSlot === slot.value
                    ? "bg-amber-400 text-[#2D2D2D]"
                    : "bg-white text-[#888] hover:bg-[#F5EDE4]"
                }`}
              >
                {slot.icon} {slot.label}
              </button>
            ))}
          </div>

          {/* Items */}
          {slotItems.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-[#999]">No {activeSlot.toLowerCase()} items in your inventory</p>
              <p className="text-[#bbb] text-sm mt-1">Visit the Shop to buy some!</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3">
              {slotItems.map((purchase) => {
                const isEquipped = equippedId === purchase.item.id;
                return (
                  <Card
                    key={purchase.id}
                    className={`${isEquipped ? "!border-amber-500 !bg-amber-50" : ""}`}
                  >
                    <div className="w-full aspect-square bg-[#F5EDE4] sketch-border-sm mb-2 flex items-center justify-center">
                      {purchase.item.imageUrl ? (
                        <img
                          src={purchase.item.imageUrl}
                          alt={purchase.item.name}
                          className="w-3/4 h-3/4 object-contain"
                        />
                      ) : (
                        <span className="text-3xl">
                          {activeSlot === "HAT" ? "🎩" : activeSlot === "SHIRT" ? "👕" : "👔"}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="font-bold text-[#2D2D2D] text-xs">{purchase.item.name}</h3>
                      <Badge rarity={purchase.item.rarity} />
                    </div>
                    <Button
                      size="sm"
                      variant={isEquipped ? "secondary" : "primary"}
                      className="w-full"
                      onClick={() =>
                        isEquipped
                          ? handleUnequip(activeSlot)
                          : handleEquip(purchase.item.id, activeSlot)
                      }
                      loading={equipping === purchase.item.id}
                    >
                      {isEquipped ? "Unequip" : "Equip"}
                    </Button>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
