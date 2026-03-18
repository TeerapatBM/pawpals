import { clsx, type ClassValue } from "clsx";

export function cn(...inputs: ClassValue[]) {
  return clsx(inputs);
}

export function formatPrice(cents: number): string {
  return `$${(cents / 100).toFixed(2)}`;
}

export function getCharacterImage(type: "DOG" | "CAT"): string {
  return `/images/characters/${type.toLowerCase()}/base.svg`;
}

export function getSkinImage(category: string, filename: string): string {
  return `/images/skins/${category.toLowerCase()}s/${filename}`;
}

export function generateAvatarColor(type: "DOG" | "CAT"): string {
  return type === "DOG" ? "#F59E0B" : "#8B5CF6";
}
