import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { registerSchema } from "@/lib/validators";
import bcrypt from "bcryptjs";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = registerSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0].message },
        { status: 400 }
      );
    }

    const { username, password, characterType } = parsed.data;

    // Check if username taken
    const existing = await prisma.user.findUnique({ where: { username } });
    if (existing) {
      return NextResponse.json(
        { error: "Username is already taken" },
        { status: 409 }
      );
    }

    const passwordHash = password ? await bcrypt.hash(password, 12) : null;

    const user = await prisma.user.create({
      data: {
        username,
        passwordHash,
        isGuest: !password,
        character: {
          create: { type: characterType },
        },
      },
      include: { character: true },
    });

    return NextResponse.json({
      id: user.id,
      username: user.username,
      characterType: user.character?.type,
    });
  } catch (error) {
    console.error("Registration error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
