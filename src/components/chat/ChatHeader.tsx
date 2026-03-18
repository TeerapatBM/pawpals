"use client";

import { CharacterViewer } from "@/components/character/CharacterViewer";
import { Button } from "@/components/ui/Button";
import type { PartnerInfo } from "@/types";

interface ChatHeaderProps {
  partner: PartnerInfo;
  onSkip: () => void;
  onEnd: () => void;
}

export function ChatHeader({ partner, onSkip, onEnd }: ChatHeaderProps) {
  return (
    <div className="flex items-center justify-between px-4 py-3 bg-white/80 backdrop-blur-sm border-b-[2.5px] border-[#2D2D2D]">
      <div className="flex items-center gap-3">
        <CharacterViewer
          characterType={partner.characterType}
          equippedHat={partner.equippedHat}
          equippedShirt={partner.equippedShirt}
          equippedOutfit={partner.equippedOutfit}
          size="sm"
        />
        <div>
          <p className="font-bold text-[#2D2D2D]">Anonymous {partner.characterType === "DOG" ? "Dog" : "Cat"}</p>
          <p className="text-xs text-green-600 font-medium">Online</p>
        </div>
      </div>

      <div className="flex gap-2">
        <Button variant="secondary" size="sm" onClick={onSkip}>
          Skip
        </Button>
        <Button variant="danger" size="sm" onClick={onEnd}>
          End
        </Button>
      </div>
    </div>
  );
}
