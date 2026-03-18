"use client";

import { Button } from "@/components/ui/Button";
import { Spinner } from "@/components/ui/Spinner";

interface MatchingQueueProps {
  onCancel: () => void;
}

export function MatchingQueue({ onCancel }: MatchingQueueProps) {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] gap-6">
      <div className="relative">
        <div className="text-7xl animate-bounce">🐾</div>
      </div>

      <div className="text-center">
        <h2 className="font-hand text-4xl font-bold mb-2">Finding your PawPal...</h2>
        <p className="text-[#888]">Looking for someone to chat with</p>
      </div>

      <Spinner size="lg" />

      <Button variant="ghost" onClick={onCancel}>
        Cancel
      </Button>
    </div>
  );
}
