import type { LucideIcon } from "lucide-react";
import {
  IdCard,
  KeyRound,
  Package,
  Smartphone,
  Wallet,
  Watch,
} from "lucide-react";
import type { ReportCategory } from "@/types/database";

const CATEGORY_ICON_MAP: Record<ReportCategory, LucideIcon> = {
  Elektronik: Smartphone,
  "Dompet/Tas": Wallet,
  "Kartu/Identitas": IdCard,
  Kunci: KeyRound,
  Aksesoris: Watch,
  Lainnya: Package,
};

interface CategoryPlaceholderProps {
  category: ReportCategory | string;
  className?: string;
  iconClassName?: string;
  showLabel?: boolean;
}

export function CategoryPlaceholder({
  category,
  className = "w-full h-full",
  iconClassName = "w-8 h-8",
  showLabel = false,
}: CategoryPlaceholderProps) {
  const Icon =
    CATEGORY_ICON_MAP[category as ReportCategory] ?? CATEGORY_ICON_MAP.Lainnya;

  return (
    <div
      className={`flex flex-col items-center justify-center gap-1.5 bg-gradient-to-br from-primary-soft to-surface-muted text-primary select-none ${className}`}
      aria-label={`Ikon kategori ${category || "Lainnya"}`}
    >
      <Icon className={iconClassName} strokeWidth={1.75} aria-hidden="true" />
      {showLabel ? (
        <span className="font-display text-[11px] leading-[14px] font-semibold text-on-primary-soft px-2 text-center truncate max-w-full">
          {category || "Lainnya"}
        </span>
      ) : null}
    </div>
  );
}
