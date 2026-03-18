"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { CharacterViewer } from "@/components/character/CharacterViewer";
import { Card } from "@/components/ui/Card";
import { Spinner } from "@/components/ui/Spinner";
import type { User } from "@/types";

export default function ProfilePage() {
  const { data: session } = useSession();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchUser() {
      try {
        const res = await fetch("/api/users/me");
        if (res.ok) setUser(await res.json());
      } finally {
        setLoading(false);
      }
    }
    if (session?.user) fetchUser();
  }, [session]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[80vh]">
        <Spinner size="lg" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="text-center py-20">
        <p className="text-gray-500">User not found</p>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-6">
      <h1 className="font-hand text-5xl font-bold mb-6">Profile</h1>

      <Card className="flex flex-col items-center py-8">
        {user.character && (
          <CharacterViewer
            characterType={user.character.type}
            equippedHat={user.character.equippedHat?.imageUrl}
            equippedShirt={user.character.equippedShirt?.imageUrl}
            equippedOutfit={user.character.equippedOutfit?.imageUrl}
            size="lg"
          />
        )}

        <h2 className="font-hand text-4xl font-bold mt-4">{user.username}</h2>

        <div className="flex items-center gap-2 mt-2">
          <span className="text-sm text-[#888] font-medium">
            {user.character?.type === "DOG" ? "🐕 Dog" : "🐈 Cat"} Character
          </span>
          {user.isGuest && (
            <span className="sketch-border-sm bg-[#F5EDE4] text-[#888] text-xs px-2 py-0.5 font-medium">
              Guest
            </span>
          )}
        </div>

        <p className="text-[#aaa] text-sm mt-4">
          Joined {new Date(user.createdAt).toLocaleDateString()}
        </p>
      </Card>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mt-6">
        <Card className="text-center py-4">
          <div className="text-2xl font-bold">
            {user.character?.type === "DOG" ? "🐕" : "🐈"}
          </div>
          <p className="text-[#999] text-xs mt-1 font-medium">Character</p>
        </Card>
        <Card className="text-center py-4">
          <div className="text-2xl font-bold text-amber-600 font-hand">
            {(user.character?.equippedHatId ? 1 : 0) +
             (user.character?.equippedShirtId ? 1 : 0) +
             (user.character?.equippedOutfitId ? 1 : 0)}
          </div>
          <p className="text-[#999] text-xs mt-1 font-medium">Equipped</p>
        </Card>
        <Card className="text-center py-4">
          <div className="text-xl font-bold text-purple-600 font-hand">Anonymous</div>
          <p className="text-[#999] text-xs mt-1 font-medium">Identity</p>
        </Card>
      </div>
    </div>
  );
}
