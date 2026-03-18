import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding database...");

  // Seed shop items - Hats
  const hats = [
    { name: "Party Hat", description: "A colorful party hat for celebrations!", category: "HAT" as const, rarity: "COMMON" as const, priceInCents: 199, imageUrl: "/images/skins/hats/party-hat.png", compatibleWith: ["DOG" as const, "CAT" as const] },
    { name: "Cowboy Hat", description: "Yeehaw! A classic cowboy hat.", category: "HAT" as const, rarity: "UNCOMMON" as const, priceInCents: 349, imageUrl: "/images/skins/hats/cowboy-hat.png", compatibleWith: ["DOG" as const, "CAT" as const] },
    { name: "Crown", description: "A majestic golden crown for royalty.", category: "HAT" as const, rarity: "RARE" as const, priceInCents: 599, imageUrl: "/images/skins/hats/crown.png", compatibleWith: ["DOG" as const, "CAT" as const] },
    { name: "Wizard Hat", description: "A mystical wizard hat with stars.", category: "HAT" as const, rarity: "LEGENDARY" as const, priceInCents: 999, imageUrl: "/images/skins/hats/wizard-hat.png", compatibleWith: ["DOG" as const, "CAT" as const] },
    { name: "Cat Ears Headband", description: "Cute cat ears headband!", category: "HAT" as const, rarity: "COMMON" as const, priceInCents: 149, imageUrl: "/images/skins/hats/cat-ears.png", compatibleWith: ["DOG" as const] },
    { name: "Bone Headband", description: "A bone-shaped headband for good dogs!", category: "HAT" as const, rarity: "COMMON" as const, priceInCents: 149, imageUrl: "/images/skins/hats/bone-headband.png", compatibleWith: ["CAT" as const] },
  ];

  // Seed shop items - Shirts
  const shirts = [
    { name: "Striped Tee", description: "A classic blue striped t-shirt.", category: "SHIRT" as const, rarity: "COMMON" as const, priceInCents: 249, imageUrl: "/images/skins/shirts/striped-tee.png", compatibleWith: ["DOG" as const, "CAT" as const] },
    { name: "Hawaiian Shirt", description: "Aloha! A tropical hawaiian shirt.", category: "SHIRT" as const, rarity: "UNCOMMON" as const, priceInCents: 399, imageUrl: "/images/skins/shirts/hawaiian.png", compatibleWith: ["DOG" as const, "CAT" as const] },
    { name: "Tuxedo Vest", description: "Looking sharp in a tuxedo vest!", category: "SHIRT" as const, rarity: "RARE" as const, priceInCents: 649, imageUrl: "/images/skins/shirts/tuxedo.png", compatibleWith: ["DOG" as const, "CAT" as const] },
    { name: "Gold Armor", description: "Legendary golden plate armor.", category: "SHIRT" as const, rarity: "LEGENDARY" as const, priceInCents: 1299, imageUrl: "/images/skins/shirts/gold-armor.png", compatibleWith: ["DOG" as const, "CAT" as const] },
  ];

  // Seed shop items - Outfits
  const outfits = [
    { name: "Sailor Outfit", description: "Ahoy! A cute sailor outfit.", category: "OUTFIT" as const, rarity: "UNCOMMON" as const, priceInCents: 499, imageUrl: "/images/skins/outfits/sailor.png", compatibleWith: ["DOG" as const, "CAT" as const] },
    { name: "Ninja Suit", description: "Stealth mode activated!", category: "OUTFIT" as const, rarity: "RARE" as const, priceInCents: 799, imageUrl: "/images/skins/outfits/ninja.png", compatibleWith: ["DOG" as const, "CAT" as const] },
    { name: "Space Suit", description: "Ready for space exploration!", category: "OUTFIT" as const, rarity: "RARE" as const, priceInCents: 899, imageUrl: "/images/skins/outfits/space-suit.png", compatibleWith: ["DOG" as const, "CAT" as const] },
    { name: "Dragon Costume", description: "Transform into a mighty dragon!", category: "OUTFIT" as const, rarity: "LEGENDARY" as const, priceInCents: 1499, imageUrl: "/images/skins/outfits/dragon.png", compatibleWith: ["DOG" as const, "CAT" as const] },
  ];

  const allItems = [...hats, ...shirts, ...outfits];

  for (const item of allItems) {
    await prisma.shopItem.upsert({
      where: { id: item.name.toLowerCase().replace(/\s+/g, "-") },
      update: {},
      create: {
        id: item.name.toLowerCase().replace(/\s+/g, "-"),
        ...item,
      },
    });
  }

  console.log(`Seeded ${allItems.length} shop items`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
