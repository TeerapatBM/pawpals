import Link from "next/link";

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 doodle-bg">
      {/* Hero */}
      <div className="text-center max-w-2xl">
        <div className="text-8xl mb-4 animate-float">🐾</div>
        <h1 className="font-hand text-7xl md:text-8xl font-bold mb-4 tracking-tight">
          Paw<span className="text-amber-500">Pals</span>
        </h1>
        <p className="text-lg text-[#666] mb-10 max-w-md mx-auto leading-relaxed">
          Chat anonymously with strangers as adorable dog or cat characters.
          Customize your character with unique skins and outfits!
        </p>

        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link
            href="/register"
            className="sketch-btn px-10 py-4 bg-amber-400 hover:bg-amber-500 text-[#2D2D2D] text-lg inline-flex items-center justify-center gap-2"
          >
            <span className="text-xl">🐕</span> Get Started
          </Link>
          <Link
            href="/login"
            className="sketch-btn px-10 py-4 bg-white hover:bg-gray-50 text-[#2D2D2D] text-lg inline-flex items-center justify-center gap-2"
          >
            <span className="text-xl">🔑</span> Sign In
          </Link>
        </div>
      </div>

      {/* Features */}
      <div className="mt-20 grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl w-full">
        <div className="sketch-card p-6 text-center">
          <div className="text-5xl mb-3">💬</div>
          <h3 className="font-hand text-2xl font-bold mb-2">Anonymous Chat</h3>
          <p className="text-[#888] text-sm">
            Connect with random strangers. No identity revealed, just pure conversation.
          </p>
        </div>
        <div className="sketch-card p-6 text-center">
          <div className="text-5xl mb-3">🐕🐈</div>
          <h3 className="font-hand text-2xl font-bold mb-2">Choose Your Character</h3>
          <p className="text-[#888] text-sm">
            Be a dog or a cat! Express yourself through your adorable character.
          </p>
        </div>
        <div className="sketch-card p-6 text-center">
          <div className="text-5xl mb-3">✨</div>
          <h3 className="font-hand text-2xl font-bold mb-2">Customize & Shop</h3>
          <p className="text-[#888] text-sm">
            Buy hats, shirts, and outfits to make your character unique!
          </p>
        </div>
      </div>

      {/* Footer */}
      <footer className="mt-20 mb-8 text-[#aaa] font-hand text-xl">
        PawPals &copy; {new Date().getFullYear()} ~ Chat responsibly 🐾
      </footer>
    </div>
  );
}
