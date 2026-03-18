import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const category = searchParams.get("category");

  // Get user's character type for compatibility filtering
  const character = await prisma.character.findUnique({
    where: { userId: session.user.id },
  });

  // Get user's purchased item IDs
  const purchases = await prisma.purchase.findMany({
    where: { userId: session.user.id },
    select: { itemId: true },
  });
  const ownedItemIds = new Set(purchases.map((p) => p.itemId));

  const where: Record<string, unknown> = { isActive: true };
  if (category && category !== "ALL") {
    where.category = category;
  }

  const items = await prisma.shopItem.findMany({
    where,
    orderBy: [{ rarity: "asc" }, { priceInCents: "asc" }],
  });

  // Add "owned" flag and filter by compatibility
  const itemsWithOwnership = items
    .filter((item) => !character || item.compatibleWith.includes(character.type))
    .map((item) => ({
      ...item,
      owned: ownedItemIds.has(item.id),
    }));

  return NextResponse.json(itemsWithOwnership);
}
