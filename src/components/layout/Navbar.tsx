"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession, signOut } from "next-auth/react";

const navItems = [
  { href: "/chat", label: "Chat", icon: "💬" },
  { href: "/shop", label: "Shop", icon: "🛍️" },
  { href: "/customize", label: "Customize", icon: "✨" },
  { href: "/inventory", label: "Inventory", icon: "🎒" },
  { href: "/profile", label: "Profile", icon: "👤" },
];

export function Navbar() {
  const pathname = usePathname();
  const { data: session } = useSession();

  return (
    <nav className="fixed top-0 left-0 right-0 z-40 bg-[#FFF8F0]/90 backdrop-blur-md border-b-[2.5px] border-[#2D2D2D]">
      <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
        {/* Logo */}
        <Link href="/chat" className="flex items-center gap-2">
          <span className="text-2xl">🐾</span>
          <span className="font-hand font-bold text-2xl">PawPals</span>
        </Link>

        {/* Nav links - desktop */}
        <div className="hidden md:flex items-center gap-1">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`px-4 py-2 text-sm font-bold transition-all sketch-border-sm ${
                pathname === item.href
                  ? "bg-amber-400 text-[#2D2D2D]"
                  : "bg-transparent text-[#666] hover:bg-[#F5EDE4] border-transparent!"
              }`}
            >
              <span className="mr-1.5">{item.icon}</span>
              {item.label}
            </Link>
          ))}
        </div>

        {/* User info + logout */}
        <div className="flex items-center gap-3">
          {session?.user && (
            <span className="text-sm text-[#888] hidden sm:block font-medium">
              {session.user.name}
            </span>
          )}
          <button
            onClick={() => signOut({ callbackUrl: "/login" })}
            className="text-sm text-[#999] hover:text-red-500 transition-colors font-bold"
          >
            Logout
          </button>
        </div>
      </div>

      {/* Mobile bottom nav */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 bg-[#FFF8F0]/95 backdrop-blur-md border-t-[2.5px] border-[#2D2D2D] px-2 py-1 z-40">
        <div className="flex items-center justify-around">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center gap-0.5 px-3 py-2 rounded-xl text-xs font-bold transition-all ${
                pathname === item.href
                  ? "text-amber-600"
                  : "text-[#999]"
              }`}
            >
              <span className="text-lg">{item.icon}</span>
              <span>{item.label}</span>
            </Link>
          ))}
        </div>
      </div>
    </nav>
  );
}
