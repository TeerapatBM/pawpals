import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { prisma } from "./prisma";
import bcrypt from "bcryptjs";

export const { handlers, signIn, signOut, auth } = NextAuth({
  providers: [
    Credentials({
      id: "credentials",
      name: "Credentials",
      credentials: {
        username: { label: "Username", type: "text" },
        password: { label: "Password", type: "password" },
        mode: { label: "Mode", type: "text" }, // "login" or "guest"
        characterType: { label: "Character Type", type: "text" },
      },
      async authorize(credentials) {
        const username = credentials?.username as string;
        const password = credentials?.password as string;
        const mode = credentials?.mode as string;
        const characterType = credentials?.characterType as string;

        if (mode === "guest") {
          // Guest registration: create user without password
          const existing = await prisma.user.findUnique({ where: { username } });
          if (existing) return null; // Username taken

          const user = await prisma.user.create({
            data: {
              username,
              isGuest: true,
              character: {
                create: {
                  type: characterType === "CAT" ? "CAT" : "DOG",
                },
              },
            },
            include: { character: true },
          });

          return {
            id: user.id,
            name: user.username,
            email: `${user.id}@pawpals.local`, // NextAuth needs email-like field
          };
        }

        // Login mode
        const user = await prisma.user.findUnique({
          where: { username },
          include: { character: true },
        });
        if (!user || !user.passwordHash) return null;

        const valid = await bcrypt.compare(password, user.passwordHash);
        if (!valid) return null;

        await prisma.user.update({
          where: { id: user.id },
          data: { lastActiveAt: new Date() },
        });

        return {
          id: user.id,
          name: user.username,
          email: `${user.id}@pawpals.local`,
        };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.userId = user.id;
        token.username = user.name;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.userId as string;
        session.user.name = token.username as string;
      }
      return session;
    },
  },
  pages: {
    signIn: "/login",
  },
  session: {
    strategy: "jwt",
  },
});
