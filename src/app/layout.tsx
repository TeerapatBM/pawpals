import type { Metadata } from "next";
import { Nunito, Caveat } from "next/font/google";
import { SessionProvider } from "next-auth/react";
import "./globals.css";

const nunito = Nunito({
  variable: "--font-nunito",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800", "900"],
});

const caveat = Caveat({
  variable: "--font-caveat",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "PawPals - Anonymous Random Chat",
  description: "Chat anonymously with strangers as cute dog or cat characters. Customize your character with unique skins!",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${nunito.variable} ${caveat.variable} antialiased min-h-screen bg-[#FFF8F0] text-[#2D2D2D]`}>
        <SessionProvider>{children}</SessionProvider>
      </body>
    </html>
  );
}
