import { create } from "zustand";
import type { Character } from "@/types";

interface CharacterState {
  character: Character | null;
  loading: boolean;
  setCharacter: (character: Character) => void;
  setLoading: (loading: boolean) => void;
  fetchCharacter: () => Promise<void>;
}

export const useCharacterStore = create<CharacterState>((set) => ({
  character: null,
  loading: false,

  setCharacter: (character) => set({ character }),
  setLoading: (loading) => set({ loading }),

  fetchCharacter: async () => {
    set({ loading: true });
    try {
      const res = await fetch("/api/characters");
      if (res.ok) {
        const data = await res.json();
        set({ character: data });
      }
    } finally {
      set({ loading: false });
    }
  },
}));
