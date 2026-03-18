export type CharacterType = "DOG" | "CAT";
export type ItemCategory = "HAT" | "SHIRT" | "OUTFIT";
export type ItemRarity = "COMMON" | "UNCOMMON" | "RARE" | "LEGENDARY";
export type ChatSessionStatus = "ACTIVE" | "ENDED_BY_USER" | "ENDED_BY_PARTNER" | "ENDED_BY_SYSTEM";

export interface User {
  id: string;
  username: string;
  isGuest: boolean;
  createdAt: string;
  character?: Character;
}

export interface Character {
  id: string;
  userId: string;
  type: CharacterType;
  equippedHatId: string | null;
  equippedShirtId: string | null;
  equippedOutfitId: string | null;
  equippedHat: ShopItem | null;
  equippedShirt: ShopItem | null;
  equippedOutfit: ShopItem | null;
}

export interface ShopItem {
  id: string;
  name: string;
  description: string | null;
  category: ItemCategory;
  rarity: ItemRarity;
  priceInCents: number;
  imageUrl: string;
  compatibleWith: CharacterType[];
  isDefault: boolean;
  isActive: boolean;
  owned?: boolean;
}

export interface Purchase {
  id: string;
  userId: string;
  itemId: string;
  pricePaidInCents: number;
  purchasedAt: string;
  item: ShopItem;
}

export interface ChatMessage {
  id: string;
  senderId: string;
  content: string;
  sentAt: string;
  isOwn: boolean;
}

export interface PartnerInfo {
  characterType: CharacterType;
  equippedHat: string | null;
  equippedShirt: string | null;
  equippedOutfit: string | null;
}
