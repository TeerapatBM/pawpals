import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { equipItemSchema } from "@/lib/validators";

export async function POST(request: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const parsed = equipItemSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0].message },
        { status: 400 }
      );
    }

    const { itemId, slot, action } = parsed.data;
    const userId = session.user.id;

    // Get character
    const character = await prisma.character.findUnique({
      where: { userId },
    });

    if (!character) {
      return NextResponse.json({ error: "Character not found" }, { status: 404 });
    }

    if (action === "equip") {
      // Verify user owns the item
      const purchase = await prisma.purchase.findUnique({
        where: { userId_itemId: { userId, itemId } },
        include: { item: true },
      });

      if (!purchase) {
        return NextResponse.json({ error: "You don't own this item" }, { status: 403 });
      }

      // Verify item category matches slot
      if (purchase.item.category !== slot) {
        return NextResponse.json({ error: "Item doesn't fit this slot" }, { status: 400 });
      }

      // Verify item is compatible with character type
      if (!purchase.item.compatibleWith.includes(character.type)) {
        return NextResponse.json(
          { error: "This item is not compatible with your character" },
          { status: 400 }
        );
      }
    }

    // Build update data
    const slotField = slot === "HAT" ? "equippedHatId" : slot === "SHIRT" ? "equippedShirtId" : "equippedOutfitId";

    const updated = await prisma.character.update({
      where: { userId },
      data: { [slotField]: action === "equip" ? itemId : null },
      include: {
        equippedHat: true,
        equippedShirt: true,
        equippedOutfit: true,
      },
    });

    return NextResponse.json(updated);
  } catch (error) {
    console.error("Equip error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
