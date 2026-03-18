"use client";

import { SessionProvider } from "next-auth/react";
import { Navbar } from "@/components/layout/Navbar";

export default function MainLayout({ children }: { children: React.ReactNode }) {
  return (
    <SessionProvider>
      <Navbar />
      <main className="pt-16 pb-20 md:pb-4 min-h-screen doodle-bg">
        {children}
      </main>
    </SessionProvider>
  );
}
