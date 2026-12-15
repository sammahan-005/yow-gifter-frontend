"use client";

import Link from "next/link";
import { Loader2, CheckCircle2 } from "lucide-react";

interface DonationStatusModalProps {
  isOpen: boolean;
  status: "loading" | "success";
  onClose: () => void;
}

export default function DonationStatusModal({ isOpen, status, onClose }: DonationStatusModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
      <div className="w-full max-w-sm overflow-hidden rounded-[20px] border border-[#E5E7E6] dark:border-[#262F2B] bg-[#FFFFFF] dark:bg-[#141917] shadow-2xl">
        {status === "loading" ? (
          <div className="flex flex-col items-center p-8 text-center">
            <div className="relative mb-4 flex h-16 w-16 items-center justify-center">
              <Loader2 className="h-9 w-9 animate-spin text-[#0A5C46] dark:text-[#10B981]" />
            </div>
            <h3 className="font-heading text-lg font-bold text-[#111312] dark:text-[#F1F4F2]">
              Publication en cours...
            </h3>
          </div>
        ) : (
          <div className="flex flex-col items-center p-8 text-center">
            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-[16px] bg-[#EFF5F1] dark:bg-[#0F1915] text-[#0A5C46] dark:text-[#10B981]">
              <CheckCircle2 className="h-7 w-7" />
            </div>
            <h3 className="font-heading text-xl font-bold text-[#111312] dark:text-[#F1F4F2]">
              Don publié avec succès !
            </h3>
            <p className="mt-2 text-xs text-[#5A615E] dark:text-[#A1ABA6]">
              Votre objet est maintenant visible dans le catalogue.
            </p>

            <div className="mt-6 flex w-full flex-col gap-2">
              <Link
                href="/explorer"
                className="flex h-11 w-full items-center justify-center rounded-[12px] bg-[#0A5C46] hover:bg-[#084B39] dark:bg-[#10B981] dark:hover:bg-[#059669] text-sm font-semibold text-white dark:text-[#07241B] transition-colors"
              >
                Voir dans l&apos;explorateur
              </Link>
              <button
                type="button"
                onClick={onClose}
                className="flex h-11 w-full items-center justify-center rounded-[12px] bg-[#F2F3F2] dark:bg-[#1B221F] text-sm font-medium text-[#111312] dark:text-[#F1F4F2] transition-colors hover:bg-[#E5E7E6] dark:hover:bg-[#262F2B] cursor-pointer"
              >
                Publier un autre don
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
