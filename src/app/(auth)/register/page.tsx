"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { CharacterPicker } from "@/components/character/CharacterPicker";
import Link from "next/link";

export default function RegisterPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [characterType, setCharacterType] = useState<"DOG" | "CAT" | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!username.trim()) {
      setError("Please enter a username");
      return;
    }
    if (!/^[a-zA-Z0-9_]+$/.test(username)) {
      setError("Username can only contain letters, numbers, and underscores");
      return;
    }
    if (username.length < 3 || username.length > 24) {
      setError("Username must be 3-24 characters");
      return;
    }
    if (!characterType) {
      setError("Please choose a character");
      return;
    }

    setLoading(true);
    try {
      const result = await signIn("credentials", {
        username,
        password: "",
        mode: "guest",
        characterType,
        redirect: false,
      });

      if (result?.error) {
        setError("Username is already taken. Try a different one!");
      } else {
        router.push("/chat");
      }
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center doodle-bg px-4">
      <div className="w-full max-w-md">
        {/* Header */}
        <div className="text-center mb-8">
          <Link href="/" className="inline-block">
            <span className="text-6xl">🐾</span>
          </Link>
          <h1 className="font-hand text-5xl font-bold mt-4">Join PawPals</h1>
          <p className="text-[#888] mt-2">Create your anonymous identity</p>
        </div>

        {/* Form */}
        <form onSubmit={handleRegister} className="sketch-card p-6 space-y-6">
          <Input
            label="Choose a Username"
            placeholder="coolpaw123"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            maxLength={24}
          />

          <div>
            <label className="block text-sm font-bold text-[#2D2D2D] mb-3">
              Choose Your Character
            </label>
            <CharacterPicker selected={characterType} onSelect={setCharacterType} />
          </div>

          {error && (
            <div className="sketch-border-sm bg-red-50 px-4 py-3 text-red-600 text-sm font-medium !border-red-400">
              {error}
            </div>
          )}

          <Button type="submit" loading={loading} className="w-full" size="lg">
            Start Chatting!
          </Button>
        </form>

        {/* Login link */}
        <p className="text-center mt-4 text-[#888] text-sm">
          Already have an account?{" "}
          <Link href="/login" className="text-amber-600 hover:text-amber-700 font-bold underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
