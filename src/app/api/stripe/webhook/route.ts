import { NextRequest, NextResponse } from "next/server";
import { stripe } from "@/lib/stripe";
import { prisma } from "@/lib/prisma";

export async function POST(request: NextRequest) {
  const body = await request.text();
  const sig = request.headers.get("stripe-signature");

  if (!sig) {
    return NextResponse.json({ error: "No signature" }, { status: 400 });
  }

  let event;
  try {
    event = stripe.webhooks.constructEvent(
      body,
      sig,
      process.env.STRIPE_WEBHOOK_SECRET!
    );
  } catch (err) {
    console.error("Webhook signature verification failed:", err);
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  if (event.type === "checkout.session.completed") {
    const session = event.data.object;
    const userId = session.metadata?.userId;
    const itemId = session.metadata?.itemId;

    if (!userId || !itemId) {
      console.error("Missing metadata in checkout session");
      return NextResponse.json({ received: true });
    }

    // Check item exists
    const item = await prisma.shopItem.findUnique({ where: { id: itemId } });
    if (!item) {
      console.error("Item not found:", itemId);
      return NextResponse.json({ received: true });
    }

    // Idempotent: check if purchase already exists
    const existing = await prisma.purchase.findUnique({
      where: { userId_itemId: { userId, itemId } },
    });

    if (!existing) {
      await prisma.purchase.create({
        data: {
          userId,
          itemId,
          stripeSessionId: session.id,
          stripePaymentId: session.payment_intent as string,
          pricePaidInCents: item.priceInCents,
        },
      });
      console.log(`Purchase created: user=${userId}, item=${itemId}`);
    }
  }

  return NextResponse.json({ received: true });
}
