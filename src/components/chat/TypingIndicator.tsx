"use client";

export function TypingIndicator() {
  return (
    <div className="flex justify-start mb-2">
      <div className="speech-bubble px-4 py-3">
        <div className="flex gap-1">
          <span className="w-2 h-2 bg-[#999] rounded-full animate-bounce [animation-delay:0ms]" />
          <span className="w-2 h-2 bg-[#999] rounded-full animate-bounce [animation-delay:150ms]" />
          <span className="w-2 h-2 bg-[#999] rounded-full animate-bounce [animation-delay:300ms]" />
        </div>
      </div>
    </div>
  );
}
