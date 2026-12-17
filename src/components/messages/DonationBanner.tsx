import Link from "next/link";

interface DonationBannerProps {
  image: string;
  title: string;
  href: string;
}

export default function DonationBanner({ image, title, href }: DonationBannerProps) {
  return (
    <div className="px-3 sm:px-4 py-1.5 border-b border-[#E5E7E6] dark:border-[#262F2B] bg-[#FFFFFF] dark:bg-[#141917]/60 flex items-center gap-2.5 shrink-0">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={image}
        alt=""
        className="w-8 h-8 rounded-[8px] object-cover shrink-0 bg-[#F2F3F2] dark:bg-[#1B221F]"
      />
      <div className="flex-1 min-w-0">
        <h3 className="text-xs sm:text-sm font-medium text-[#111312] dark:text-[#F1F4F2] truncate">
          {title}
        </h3>
      </div>
      <Link
        href={href}
        className="shrink-0 text-xs font-semibold text-[#0A5C46] dark:text-[#10B981] hover:underline px-2 py-1"
      >
        Voir
      </Link>
    </div>
  );
}
