interface BadgeProps {
  rarity: string;
  className?: string;
}

const rarityClasses: Record<string, string> = {
  COMMON: "rarity-common",
  UNCOMMON: "rarity-uncommon",
  RARE: "rarity-rare",
  LEGENDARY: "rarity-legendary",
};

export function Badge({ rarity, className = "" }: BadgeProps) {
  const rarityClass = rarityClasses[rarity] || "rarity-common";

  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 text-xs font-bold sketch-border-sm ${rarityClass} ${className}`}
    >
      {rarity}
    </span>
  );
}
