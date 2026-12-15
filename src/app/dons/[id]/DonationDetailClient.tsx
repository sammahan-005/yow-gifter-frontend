"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, MapPin, MessageSquare } from "lucide-react";
import AppHeader from "@/components/layout/AppHeader";
import Footer from "@/components/layout/Footer";
import { authService } from "@/services/auth.service";
import { requestService } from "@/services/request.service";
import { Donation } from "@/types";
import { DonationGallery, DonationSpecs, FifoQueueSection, DonorCard } from "@/components/dons";
import ConfirmModal from "@/components/ui/ConfirmModal";
import ReportModal from "@/components/report/ReportModal";
import { useUiPreferences } from "@/providers";

function computeRemainingSeconds(expiresAt?: string): number {
  if (!expiresAt) return 48 * 3600;
  const diffMs = new Date(expiresAt).getTime() - Date.now();
  return Math.max(0, Math.floor(diffMs / 1000));
}

function formatRelativeDate(dateString?: string) {
  if (!dateString) return "";
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return dateString;
  const diffMin = Math.max(0, Math.floor((Date.now() - date.getTime()) / 60000));
  const diffH = Math.floor(diffMin / 60);
  const diffD = Math.floor(diffH / 24);
  if (diffMin < 60) return `il y a ${diffMin} min`;
  if (diffH < 24) return `il y a ${diffH}h`;
  if (diffD < 7) return `il y a ${diffD}j`;
  return new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "short" }).format(date);
}

interface DonationDetailClientProps {
  id: string;
  initialDonation: Donation | null;
  initialError: boolean;
}

export default function DonationDetailClient({
  id,
  initialDonation,
  initialError,
}: DonationDetailClientProps) {
  const router = useRouter();
  const { lang } = useUiPreferences();
  const [donation, setDonation] = useState<Donation | null>(initialDonation);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [userQueueStatus, setUserQueueStatus] = useState<"NONE" | "PRIORITY" | "WAITING">("NONE");
  const [queuePosition, setQueuePosition] = useState<number>(0);
  const [totalQueue, setTotalQueue] = useState<number>(initialDonation?.queueCount || 0);
  const [timeLeft, setTimeLeft] = useState<number>(48 * 3600);
  const [currentRequestId, setCurrentRequestId] = useState<number | null>(null);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [showReportModal, setShowReportModal] = useState(false);

  useEffect(() => {
    let isMounted = true;

    async function checkUserStatus() {
      if (typeof window === "undefined" || !localStorage.getItem("yg_jwt")) return;

      try {
        const [me, myRequests] = await Promise.all([
          authService.getMe(),
          requestService.getMyRequests(),
        ]);

        if (me && isMounted) setCurrentUserId(String(me.id));

        const myReq = myRequests.find((r) => String(r.donationId) === String(id));
        if (myReq && isMounted) {
          setCurrentRequestId(myReq.id);
          if (myReq.status === "PRIORITY") {
            setUserQueueStatus("PRIORITY");
            setQueuePosition(1);
            setTimeLeft(computeRemainingSeconds(myReq.expiresAt));
          } else if (myReq.status === "WAITING") {
            setUserQueueStatus("WAITING");
            setQueuePosition(myReq.positionInQueue || 1);
          }
        }
      } catch {}
    }

    checkUserStatus();
    return () => {
      isMounted = false;
    };
  }, [id]);

  useEffect(() => {
    if (userQueueStatus !== "PRIORITY") return;
    const interval = setInterval(() => {
      setTimeLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(interval);
  }, [userQueueStatus]);

  const formatTime = (seconds: number) => {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    if (hrs > 0) return `${hrs}h ${mins.toString().padStart(2, "0")}m`;
    return `${mins.toString().padStart(2, "0")}m ${secs.toString().padStart(2, "0")}s`;
  };

  const handleJoinQueue = async () => {
    if (!donation) return;
    setActionError(null);

    if (typeof window !== "undefined" && !localStorage.getItem("yg_jwt")) {
      router.push("/auth");
      return;
    }

    try {
      const req = await requestService.joinQueue(id);
      setCurrentRequestId(req.id);
      if (req.status === "PRIORITY") {
        setUserQueueStatus("PRIORITY");
        setQueuePosition(1);
        setTotalQueue((prev) => prev + 1);
        setTimeLeft(computeRemainingSeconds(req.expiresAt));
        setDonation((prev) => (prev ? { ...prev, status: "RESERVED" } : prev));
      } else {
        setUserQueueStatus("WAITING");
        setQueuePosition(req.positionInQueue || totalQueue + 1);
        setTotalQueue((prev) => prev + 1);
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Erreur lors de la demande";
      setActionError(msg);
    }
  };

  const confirmCancelRequest = async () => {
    setShowCancelModal(false);
    setActionError(null);
    if (currentRequestId) {
      try {
        await requestService.cancelRequest(currentRequestId);
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : "Erreur lors du désistement";
        setActionError(msg);
        return;
      }
    }
    setUserQueueStatus("NONE");
    setQueuePosition(0);
    setCurrentRequestId(null);
    setTotalQueue((prev) => Math.max(0, prev - 1));
  };

  if (initialError || !donation)
    return (
      <div className="min-h-screen bg-[#FAFAFA] dark:bg-[#0B0E0D] text-[#111312] dark:text-[#F1F4F2] flex flex-col justify-between">
        <AppHeader />
        <div className="text-center py-32 text-sm text-[#5A615E] dark:text-[#A1ABA6]">
          Don introuvable ou erreur réseau.
        </div>
        <Footer />
      </div>
    );

  const statusText =
    donation.status === "AVAILABLE"
      ? lang === "fr"
        ? "Disponible"
        : "Available"
      : donation.status === "RESERVED"
        ? lang === "fr"
          ? "Réservé"
          : "Reserved"
        : lang === "fr"
          ? "Donné"
          : "Given";

  return (
    <div className="min-h-screen bg-[#FAFAFA] dark:bg-[#0B0E0D] text-[#111312] dark:text-[#F1F4F2] flex flex-col">
      <AppHeader />
      <main className="flex-1 pt-24 pb-16">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <Link
            href="/explorer"
            className="inline-flex items-center gap-1.5 text-sm text-[#5A615E] dark:text-[#A1ABA6] hover:text-[#111312] dark:hover:text-[#F1F4F2] transition-colors mb-6"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{lang === "fr" ? "Explorer" : "Explore"}</span>
          </Link>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            <div className="lg:col-span-7 space-y-6">
              <DonationGallery
                title={donation.title}
                images={donation.images}
                status={donation.status}
                activeImageIndex={activeImageIndex}
                onSelectImage={setActiveImageIndex}
              />
              <DonationSpecs
                description={donation.description}
                category={donation.category}
                condition={donation.condition}
                quantity={donation.quantity}
              />
            </div>

            <div className="lg:col-span-5 space-y-5">
              <div>
                <p className="text-xs text-[#5A615E] dark:text-[#A1ABA6]">
                  {statusText}
                  {donation.createdAt ? ` · ${formatRelativeDate(donation.createdAt)}` : ""}
                </p>
                <h1 className="font-heading text-2xl sm:text-3xl font-bold text-[#111312] dark:text-[#F1F4F2] mt-1.5 leading-tight">
                  {donation.title}
                </h1>
                <div className="flex items-center gap-1.5 text-sm text-[#5A615E] dark:text-[#A1ABA6] mt-2.5">
                  <MapPin className="w-4 h-4 shrink-0" />
                  <span>
                    {donation.neighborhood}
                    {donation.city ? `, ${donation.city}` : ""}
                  </span>
                </div>
              </div>

              {actionError && (
                <div
                  role="alert"
                  className="p-3 rounded-[12px] bg-red-500/10 border border-red-500/20 text-red-600 dark:text-red-400 text-xs font-medium"
                >
                  {actionError}
                </div>
              )}

              {currentUserId && currentUserId === donation.donor.id ? (
                <div className="pt-5 border-t border-[#E5E7E6] dark:border-[#262F2B] space-y-3">
                  <span className="inline-flex items-center px-2.5 py-1 rounded-[10px] bg-[#EFF5F1] dark:bg-[#0F1915] text-[#0A5C46] dark:text-[#10B981] text-xs font-semibold">
                    {lang === "fr"
                      ? "Vous êtes le donateur de cet objet"
                      : "You are the donor of this item"}
                  </span>
                  <p className="text-xs text-[#5A615E] dark:text-[#A1ABA6] leading-relaxed">
                    {donation.status === "GIVEN"
                      ? lang === "fr"
                        ? "Cet objet a été remis à son bénéficiaire. Le don est clôturé."
                        : "This item has been handed over to its recipient. The donation is closed."
                      : donation.status === "SUSPENDED"
                        ? lang === "fr"
                          ? "Cette annonce est actuellement suspendue."
                          : "This listing is currently suspended."
                        : donation.status === "RESERVED"
                          ? "Un bénéficiaire prioritaire attend votre réponse dans la messagerie pour fixer le rendez-vous."
                          : totalQueue === 0
                            ? "Votre annonce est visible dans le catalogue. Dès qu'une personne la demandera, une conversation privée sera créée automatiquement."
                            : `${totalQueue} personne(s) dans la file d'attente.`}
                  </p>
                  {donation.status === "RESERVED" && (
                    <Link
                      href={`/messages?donation=${id}`}
                      className="w-full h-11 bg-[#0A5C46] hover:bg-[#084B39] dark:bg-[#10B981] dark:hover:bg-[#059669] text-white dark:text-[#07241B] font-semibold text-sm rounded-[12px] flex items-center justify-center gap-2 transition-colors"
                    >
                      <MessageSquare className="w-4 h-4" />
                      <span>Ouvrir la conversation avec le bénéficiaire</span>
                    </Link>
                  )}
                </div>
              ) : donation.status === "GIVEN" || donation.status === "SUSPENDED" ? (
                <div className="pt-5 border-t border-[#E5E7E6] dark:border-[#262F2B] space-y-2">
                  <span className="inline-flex items-center px-2.5 py-1 rounded-[10px] bg-[#F2F3F2] dark:bg-[#1B221F] text-[#5A615E] dark:text-[#A1ABA6] text-xs font-semibold">
                    {donation.status === "GIVEN"
                      ? lang === "fr"
                        ? "Objet déjà donné"
                        : "Item already given"
                      : lang === "fr"
                        ? "Annonce suspendue"
                        : "Listing suspended"}
                  </span>
                  <p className="text-xs text-[#5A615E] dark:text-[#A1ABA6] leading-relaxed">
                    {donation.status === "GIVEN"
                      ? lang === "fr"
                        ? "Cet objet a déjà trouvé preneur. Il n'est plus possible de le demander ou d'ouvrir une discussion."
                        : "This item has already been given away. It is no longer available for requests or discussion."
                      : lang === "fr"
                        ? "Cette annonce n'est plus disponible."
                        : "This listing is no longer available."}
                  </p>
                </div>
              ) : (
                <FifoQueueSection
                  userQueueStatus={userQueueStatus}
                  queuePosition={queuePosition}
                  totalQueue={totalQueue}
                  timeLeft={timeLeft}
                  formatTime={formatTime}
                  onJoinQueue={handleJoinQueue}
                  onCancelRequest={() => setShowCancelModal(true)}
                  donationId={id}
                />
              )}

              <DonorCard
                username={donation.donor.username}
                avatarUrl={donation.donor.avatarUrl}
                neighborhood={donation.donor.neighborhood}
                campusBadge={donation.donor.campusBadge}
                onReport={
                  currentUserId && currentUserId === donation.donor.id
                    ? undefined
                    : () => setShowReportModal(true)
                }
              />
            </div>
          </div>
        </div>
      </main>
      <Footer />

      <ConfirmModal
        isOpen={showCancelModal}
        onClose={() => setShowCancelModal(false)}
        onConfirm={confirmCancelRequest}
        title="Se désister ?"
        description="Êtes-vous sûr de vouloir abandonner votre place dans la file d'attente ? Un autre bénéficiaire prendra votre place."
        confirmLabel="Oui, me désister"
      />

      <ReportModal
        userId={donation.donor.id}
        username={donation.donor.username}
        donationId={donation.id}
        isOpen={showReportModal}
        onClose={() => setShowReportModal(false)}
      />
    </div>
  );
}
