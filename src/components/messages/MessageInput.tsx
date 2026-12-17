"use client";

import { useEffect, useRef } from "react";
import { Send } from "lucide-react";

interface MessageInputProps {
  value: string;
  disabled?: boolean;
  placeholder?: string;
  onChange: (val: string) => void;
  onSubmit: (e: React.FormEvent) => void;
}

export default function MessageInput({
  value,
  disabled = false,
  placeholder = "Écrire un message...",
  onChange,
  onSubmit,
}: MessageInputProps) {
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 104)}px`;
  }, [value]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      if (!disabled && value.trim()) {
        onSubmit(e as unknown as React.FormEvent);
      }
    }
  };

  return (
    <form
      onSubmit={onSubmit}
      className="px-3 py-2.5 bg-[#FAFAFA] dark:bg-[#0B0E0D] border-t border-[#E5E7E6] dark:border-[#262F2B] flex items-end gap-2 shrink-0"
    >
      <textarea
        ref={textareaRef}
        rows={1}
        value={value}
        disabled={disabled}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        className="flex-1 min-h-10 max-h-[104px] py-2.5 px-4 bg-[#FFFFFF] dark:bg-[#141917] border border-[#E5E7E6] dark:border-[#262F2B] rounded-[12px] text-sm leading-5 text-[#111312] dark:text-[#F1F4F2] placeholder:text-[#5A615E] dark:placeholder:text-[#A1ABA6] focus:outline-none focus:border-[#0A5C46] dark:focus:border-[#10B981] disabled:opacity-50 transition-colors resize-none"
      />
      <button
        type="submit"
        disabled={disabled || !value.trim()}
        aria-label="Envoyer"
        className="w-10 h-10 shrink-0 rounded-[12px] bg-[#0A5C46] hover:bg-[#084B39] dark:bg-[#10B981] dark:hover:bg-[#059669] disabled:opacity-40 flex items-center justify-center transition-colors cursor-pointer text-white dark:text-[#07241B]"
      >
        <Send className="w-4 h-4" />
      </button>
    </form>
  );
}
