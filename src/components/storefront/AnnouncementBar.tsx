import { Truck } from "lucide-react";

export interface AnnouncementBarProps {
  text: string;
}

export function AnnouncementBar({ text }: AnnouncementBarProps) {
  return (
    <div
      role="region"
      aria-label="Pengumuman toko"
      className="border-b border-[#BAE6FD]/60 bg-[#E0F2FE] px-4 py-2 text-center text-xs font-medium text-[#0369A1]"
    >
      <div className="mx-auto flex max-w-7xl items-center justify-center gap-2">
        <Truck className="hidden h-3.5 w-3.5 shrink-0 sm:inline-block" strokeWidth={1.75} />
        <p className="leading-snug">{text}</p>
      </div>
    </div>
  );
}
