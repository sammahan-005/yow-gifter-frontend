"use client";

import Image from "next/image";
import { Check, Snowflake } from "lucide-react";
import SantaHat from "@/components/ui/SantaHat";
import ChristmasDecorations from "@/components/home/ChristmasDecorations";
import PwaInstallButton from "@/components/ui/PwaInstallButton";
import { isChristmasSeason } from "@/lib/season";
import { useUiPreferences } from "@/providers";

export default function AuthSidePanel() {
  const { lang } = useUiPreferences();
  const christmas = isChristmasSeason();

  const items =
    lang === "fr"
      ? [
          "Toujours gratuit, du début à la fin",
          "Chacun a sa chance, dans l'ordre des demandes",
          "Vos informations personnelles restent bien gardées",
        ]
      : [
          "Always free, from start to finish",
          "Everyone gets a fair turn, first come first served",
          "Your personal details stay safe and private",
        ];

  return (
    <div className="hidden lg:flex lg:col-span-6">
      <div className="relative overflow-hidden w-full rounded-[20px] bg-[#07241B] text-[#F1F4F2] p-8 xl:p-10 flex flex-col justify-between min-h-[540px]">
        <ChristmasDecorations />

        <div className="relative z-10 space-y-6">
          <div className="inline-flex items-center gap-2.5">
            <span className="w-9 h-9 rounded-[10px] bg-white p-1 flex items-center justify-center shrink-0">
              <Image
                src="/images/logo.png"
                alt="Logo Yow Gifter"
                width={32}
                height={32}
                className="w-full h-full object-contain"
              />
            </span>
            <span className="relative font-heading font-bold text-lg text-white tracking-tight">
              Yow Gifter
              <SantaHat />
            </span>
          </div>

          {christmas && (
            <div className="flex items-center gap-2 text-xs font-medium text-[#9BE564]">
              <Snowflake className="w-3.5 h-3.5 shrink-0" />
              <span>
                {lang === "fr"
                  ? "Joyeuses fêtes · Entraide locale"
                  : "Happy holidays · Local sharing"}
              </span>
            </div>
          )}

          <div className="space-y-3">
            <h2 className="font-heading text-3xl xl:text-4xl font-bold leading-tight text-white">
              {lang === "fr"
                ? "Ce qui ne vous sert plus peut faire un heureux."
                : "What you no longer use can make someone's day."}
            </h2>
            <p className="text-sm text-[#A1ABA6] leading-relaxed max-w-md">
              {lang === "fr"
                ? "Entre voisins, on s'entraide librement : pas d'argent en jeu, juste de la générosité près de chez vous."
                : "Neighbors helping neighbors freely — no money involved, just kindness close to home."}
            </p>
          </div>

          <ul className="space-y-2.5 pt-2">
            {items.map((item) => (
              <li key={item} className="flex items-center gap-2.5 text-sm text-[#F1F4F2]">
                <Check className="w-4 h-4 text-[#10B981] shrink-0" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="relative z-10 pt-6 border-t border-white/10 flex items-center justify-between gap-4">
          <span className="text-xs text-[#A1ABA6]">
            {lang === "fr" ? "Préférez l'application mobile ?" : "Prefer the mobile app?"}
          </span>
          <PwaInstallButton variant="ghost" className="py-2 px-4 text-xs" />
        </div>
      </div>
    </div>
  );
}
