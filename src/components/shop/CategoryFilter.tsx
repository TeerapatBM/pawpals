"use client";

import type { ItemCategory } from "@/types";

const categories = [
  { value: "ALL", label: "All Items", icon: "🛍️" },
  { value: "HAT", label: "Hats", icon: "🎩" },
  { value: "SHIRT", label: "Shirts", icon: "👕" },
  { value: "OUTFIT", label: "Outfits", icon: "👔" },
] as const;

interface CategoryFilterProps {
  active: ItemCategory | "ALL";
  onChange: (category: ItemCategory | "ALL") => void;
}

export function CategoryFilter({ active, onChange }: CategoryFilterProps) {
  return (
    <div className="flex gap-2 overflow-x-auto pb-2">
      {categories.map((cat) => (
        <button
          key={cat.value}
          onClick={() => onChange(cat.value)}
          className={`flex items-center gap-2 px-4 py-2 text-sm font-bold whitespace-nowrap transition-all sketch-border-sm ${
            active === cat.value
              ? "bg-amber-400 text-[#2D2D2D]"
              : "bg-white text-[#888] hover:bg-[#F5EDE4]"
          }`}
        >
          <span>{cat.icon}</span>
          {cat.label}
        </button>
      ))}
    </div>
  );
}
