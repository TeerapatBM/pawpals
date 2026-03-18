import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { stripe } from "@/lib/stripe";
import { checkoutSchema } from "@/lib/validators";

export async function POST(request: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const parsed = checkoutSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0].message },
        { status: 400 }
      );
    }

    const { itemId } = parsed.data;
    const userId = session.user.id;

    // Check item exists
    const item = await prisma.shopItem.findUnique({ where: { id: itemId } });
    if (!item || !item.isActive) {
      return NextResponse.json({ error: "Item not found" }, { status: 404 });
    }

    // Check not already purchased
    const existing = await prisma.purchase.findUnique({
      where: { userId_itemId: { userId, itemId } },
    });
    if (existing) {
      return NextResponse.json({ error: "You already own this item" }, { status: 409 });
    }

    // Check character compatibility
    const character = await prisma.character.findUnique({ where: { userId } });
    if (character && !item.compatibleWith.includes(character.type)) {
      return NextResponse.json(
        { error: "Item not compatible with your character" },
        { status: 400 }
      );
    }

    // Create Stripe Checkout Session
    const checkoutSession = await stripe.checkout.sessions.create({
      payment_method_types: ["card"],
      line_items: [
        {
          price_data: {
            currency: "usd",
            product_data: {
              name: item.name,
              description: item.description || undefined,
              images: item.imageUrl ? [`${process.env.NEXTAUTH_URL}${item.imageUrl}`] : [],
            },
            unit_amount: item.priceInCents,
          },
          quantity: 1,
        },
      ],
      mode: "payment",
      success_url: `${process.env.NEXTAUTH_URL}/shop?purchased=${itemId}`,
      cancel_url: `${process.env.NEXTAUTH_URL}/shop`,
      metadata: {
        userId,
        itemId,
      },
    });

    return NextResponse.json({ url: checkoutSession.url });
  } catch (error) {
    console.error("Checkout error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
