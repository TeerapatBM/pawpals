"use client";

interface CharacterViewerProps {
  characterType: "DOG" | "CAT";
  equippedHat?: string | null;
  equippedShirt?: string | null;
  equippedOutfit?: string | null;
  size?: "sm" | "md" | "lg";
}

const sizeMap = {
  sm: { container: "w-16 h-16", character: "text-3xl" },
  md: { container: "w-28 h-28", character: "text-6xl" },
  lg: { container: "w-40 h-40", character: "text-8xl" },
};

export function CharacterViewer({
  characterType,
  equippedHat,
  equippedShirt,
  equippedOutfit,
  size = "md",
}: CharacterViewerProps) {
  const s = sizeMap[size];
  const bgColor = characterType === "DOG" ? "bg-amber-50" : "bg-purple-50";
  const borderColor = characterType === "DOG" ? "!border-amber-500" : "!border-purple-500";

  return (
    <div
      className={`relative ${s.container} sketch-border ${bgColor} ${borderColor} flex items-center justify-center overflow-hidden`}
    >
      {/* Base character */}
      <div className={`${s.character} select-none`}>
        {characterType === "DOG" ? "🐕" : "🐈"}
      </div>

      {/* Equipped outfit overlay */}
      {equippedOutfit && (
        <div className="absolute inset-0 flex items-center justify-center">
          <img src={equippedOutfit} alt="outfit" className="w-3/4 h-3/4 object-contain" />
        </div>
      )}

      {/* Equipped shirt overlay */}
      {equippedShirt && (
        <div className="absolute bottom-1 left-1/2 -translate-x-1/2">
          <img src={equippedShirt} alt="shirt" className="w-2/3 object-contain" />
        </div>
      )}

      {/* Equipped hat overlay */}
      {equippedHat && (
        <div className="absolute top-0 left-1/2 -translate-x-1/2">
          <img src={equippedHat} alt="hat" className="w-1/2 object-contain" />
        </div>
      )}
    </div>
  );
}
