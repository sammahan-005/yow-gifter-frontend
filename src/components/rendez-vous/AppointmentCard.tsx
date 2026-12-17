"use client";

import { useState } from "react";
import Link from "next/link";
import { Calendar, ExternalLink, MapPin, MessageSquare, QrCode, ScanLine } from "lucide-react";
import { formatImageUrl } from "@/services/donation.service";
import { appointmentService, type AppointmentItem } from "@/services/appointment.service";
import { useUiPreferences } from "@/providers";
import QrCodeDisplay from "./QrCodeDisplay";
import QrCodeScanner from "./QrCodeScanner";

interface AppointmentCardProps {
  appointment: AppointmentItem;
  onUpdated: (updated: AppointmentItem) => void;
}

export default function AppointmentCard({ appointment, onUpdated }: AppointmentCardProps) {
  const { lang } = useUiPreferences();
  const [showQr, setShowQr] = useState(false);
  const [showScanner, setShowScanner] = useState(false);

  const isScheduled = appointment.status === "SCHEDULED";
  const isCompleted = appointment.status === "COMPLETED";
  const isDonor = appointment.role === "DONOR";
  const otherName = appointment.counterpart.firstName || appointment.counterpart.username;

  const handleConfirm = async (code: string) => {
    const updated = await appointmentService.confirmHandover(appointment.id, code);
    onUpdated(updated);
  };

  return (
    <>
      <div className="flex items-center justify-between gap-4 py-4">
        <Link
          href={`/dons/${appointment.donationId}`}
          className="flex min-w-0 flex-1 items-center gap-3.5 group"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={formatImageUrl(appointment.donationImageUrl)}
            alt={appointment.donationTitle}
            className="h-12 w-12 shrink-0 rounded-[12px] bg-[#F2F3F2] dark:bg-[#1B221F] object-cover"
          />
          <div className="min-w-0 flex-1">
            <h3 className="truncate font-heading text-sm sm:text-[15px] font-semibold text-[#111312] dark:text-[#F1F4F2] group-hover:text-[#0A5C46] dark:group-hover:text-[#10B981] transition-colors">
              {appointment.donationTitle}
            </h3>
            <p className="mt-0.5 truncate text-xs text-[#5A615E] dark:text-[#A1ABA6]">
              {isDonor ? (lang === "fr" ? "Avec" : "With") : lang === "fr" ? "Avec" : "With"}{" "}
              {otherName}
            </p>
            <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-[#5A615E] dark:text-[#A1ABA6]">
              <span className="flex items-center gap-1">
                <Calendar className="h-3 w-3 shrink-0" />
                <span>{formatDateShort(appointment.scheduledAt)}</span>
              </span>
              <span className="flex min-w-0 items-center gap-1">
                <MapPin className="h-3 w-3 shrink-0" />
                <span className="truncate">{appointment.location}</span>
              </span>
              {appointment.latitude != null && appointment.longitude != null && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    window.open(
                      `https://www.google.com/maps/search/?api=1&query=${appointment.latitude},${appointment.longitude}`,
                      "_blank",
                      "noopener,noreferrer"
                    );
                  }}
                  className="inline-flex shrink-0 items-center gap-0.5 font-semibold text-[#0A5C46] dark:text-[#10B981] hover:underline cursor-pointer"
                >
                  <span>{lang === "fr" ? "Itinéraire" : "Directions"}</span>
                  <ExternalLink className="h-3 w-3" />
                </button>
              )}
            </div>
          </div>
        </Link>

        {isCompleted && (
          <span className="shrink-0 text-xs font-semibold text-[#0A5C46] dark:text-[#10B981]">
            {lang === "fr" ? "Remis" : "Completed"}
          </span>
        )}

        {isScheduled && (
          <div className="flex shrink-0 items-center gap-2">
            {isDonor ? (
              <button
                type="button"
                onClick={() => setShowQr(true)}
                className="inline-flex h-9 px-3.5 items-center justify-center gap-1.5 rounded-[12px] bg-[#0A5C46] hover:bg-[#084B39] dark:bg-[#10B981] dark:hover:bg-[#059669] text-white dark:text-[#07241B] text-xs font-semibold transition-colors cursor-pointer"
              >
                <QrCode className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">QR code</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setShowScanner(true)}
                className="inline-flex h-9 px-3.5 items-center justify-center gap-1.5 rounded-[12px] bg-[#0A5C46] hover:bg-[#084B39] dark:bg-[#10B981] dark:hover:bg-[#059669] text-white dark:text-[#07241B] text-xs font-semibold transition-colors cursor-pointer"
              >
                <ScanLine className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">
                  {lang === "fr" ? "Valider remise" : "Confirm handoff"}
                </span>
              </button>
            )}
            <Link
              href={`/messages?conv=${appointment.conversationId}`}
              aria-label="Ouvrir la conversation"
              title="Ouvrir la conversation"
              className="inline-flex h-9 w-9 items-center justify-center rounded-[12px] border border-[#E5E7E6] dark:border-[#262F2B] bg-[#FFFFFF] dark:bg-[#141917] text-[#111312] dark:text-[#F1F4F2] hover:bg-[#F2F3F2] dark:hover:bg-[#1B221F] transition-colors"
            >
              <MessageSquare className="h-4 w-4" />
            </Link>
          </div>
        )}
      </div>

      {showQr && <QrCodeDisplay appointment={appointment} onClose={() => setShowQr(false)} />}
      {showScanner && (
        <QrCodeScanner onDetected={handleConfirm} onClose={() => setShowScanner(false)} />
      )}
    </>
  );
}

function formatDateShort(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return new Intl.DateTimeFormat("fr-FR", {
    weekday: "short",
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  }).format(d);
}
