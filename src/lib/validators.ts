import { z } from "zod";

export const registerSchema = z.object({
  username: z
    .string()
    .min(3, "Username must be at least 3 characters")
    .max(24, "Username must be at most 24 characters")
    .regex(/^[a-zA-Z0-9_]+$/, "Username can only contain letters, numbers, and underscores"),
  password: z
    .string()
    .min(6, "Password must be at least 6 characters")
    .optional()
    .or(z.literal("")),
  characterType: z.enum(["DOG", "CAT"]),
});

export const loginSchema = z.object({
  username: z.string().min(1, "Username is required"),
  password: z.string().min(1, "Password is required"),
});

export const equipItemSchema = z.object({
  itemId: z.string().cuid(),
  slot: z.enum(["HAT", "SHIRT", "OUTFIT"]),
  action: z.enum(["equip", "unequip"]),
});

export const sendMessageSchema = z.object({
  content: z.string().min(1).max(2000),
});

export const checkoutSchema = z.object({
  itemId: z.string().cuid(),
});
