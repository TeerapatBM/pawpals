export const APP_NAME = "PawPals";
export const MAX_MESSAGE_LENGTH = 2000;
export const MAX_USERNAME_LENGTH = 24;
export const MIN_USERNAME_LENGTH = 3;
export const USERNAME_REGEX = /^[a-zA-Z0-9_]+$/;
export const SOCKET_RECONNECT_ATTEMPTS = 5;
export const TYPING_TIMEOUT_MS = 3000;

export const RARITY_COLORS: Record<string, string> = {
  COMMON: "#9CA3AF",
  UNCOMMON: "#10B981",
  RARE: "#3B82F6",
  LEGENDARY: "#F59E0B",
};

export const CATEGORY_LABELS: Record<string, string> = {
  HAT: "Hats",
  SHIRT: "Shirts",
  OUTFIT: "Outfits",
};
