"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import SearchInput from "@/components/ui/SearchInput";
import { matchesSearch } from "@/lib/chat";
import type { Conversation } from "@/types";
import ConversationListItem from "./ConversationListItem";

interface ConversationListProps {
  conversations: Conversation[];
  currentUserId: string;
  selectedId: string | null;
  appointmentConvIds?: Set<string>;
  onSelect: (id: string) => void;
  title?: string;
}

export default function ConversationList({
  conversations,
  currentUserId,
  selectedId,
  appointmentConvIds,
  onSelect,
  title = "Messages",
}: ConversationListProps) {
  const [query, setQuery] = useState("");
  const visible = conversations.filter((c) => matchesSearch(c, query));

  return (
    <div className="flex flex-col flex-1 min-h-0 bg-[#FAFAFA] dark:bg-[#0B0E0D]">
      <div className="px-4 pt-4 pb-3 space-y-3 shrink-0">
        <div className="flex items-center gap-2">
          <Link
            href="/explorer"
            aria-label="Retour à Explorer les dons"
            className="lg:hidden w-9 h-9 rounded-[10px] flex items-center justify-center -ml-1.5 hover:bg-[#F2F3F2] dark:hover:bg-[#1B221F] transition-colors text-[#111312] dark:text-[#F1F4F2]"
          >
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <h2 className="font-heading text-xl font-bold text-[#111312] dark:text-[#F1F4F2] flex-1 tracking-tight">
            {title}
          </h2>
        </div>
        <SearchInput value={query} onChange={setQuery} placeholder="Rechercher..." />
      </div>

      <div className="flex-1 min-h-0 overflow-y-auto custom-scrollbar divide-y divide-[#E5E7E6]/60 dark:divide-[#262F2B]/60">
        {visible.length === 0 ? (
          <p className="p-6 text-center text-sm text-[#5A615E] dark:text-[#A1ABA6]">
            {conversations.length === 0
              ? "Aucune conversation en cours."
              : "Aucun résultat pour cette recherche."}
          </p>
        ) : (
          visible.map((c) => (
            <ConversationListItem
              key={c.id}
              conversation={c}
              currentUserId={currentUserId}
              isSelected={c.id === selectedId}
              hasAppointment={appointmentConvIds?.has(c.id)}
              onSelect={() => onSelect(c.id)}
            />
          ))
        )}
      </div>
    </div>
  );
}
