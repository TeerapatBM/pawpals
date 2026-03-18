"use client";

interface CharacterPickerProps {
  selected: "DOG" | "CAT" | null;
  onSelect: (type: "DOG" | "CAT") => void;
}

export function CharacterPicker({ selected, onSelect }: CharacterPickerProps) {
  return (
    <div className="flex gap-6 justify-center">
      <button
        type="button"
        onClick={() => onSelect("DOG")}
        className={`flex flex-col items-center gap-3 p-6 sketch-card transition-all duration-200 ${
          selected === "DOG"
            ? "!bg-amber-100 !border-amber-500"
            : "hover:!bg-[#F5EDE4]"
        }`}
      >
        <div className="text-6xl">🐕</div>
        <span className={`font-bold text-lg font-hand text-xl ${selected === "DOG" ? "text-amber-600" : "text-[#999]"}`}>
          Dog
        </span>
      </button>

      <button
        type="button"
        onClick={() => onSelect("CAT")}
        className={`flex flex-col items-center gap-3 p-6 sketch-card transition-all duration-200 ${
          selected === "CAT"
            ? "!bg-purple-100 !border-purple-500"
            : "hover:!bg-[#F5EDE4]"
        }`}
      >
        <div className="text-6xl">🐈</div>
        <span className={`font-bold text-lg font-hand text-xl ${selected === "CAT" ? "text-purple-600" : "text-[#999]"}`}>
          Cat
        </span>
      </button>
    </div>
  );
}
