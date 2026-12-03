"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  CheckCircle2,
  MapPin,
  Plus,
  Search,
  SearchX,
  Sparkles,
  X,
} from "lucide-react";
import { CategoryPlaceholder } from "@/components/CategoryPlaceholder";
import { formatRelativeTime } from "@/lib/utils";
import {
  REPORT_CATEGORIES,
  type Report,
  type ReportCategory,
} from "@/types/database";

export type FilterType = "all" | "lost" | "found";
export type FilterCategory = "Semua" | ReportCategory;

interface HomeFeedProps {
  reports: Report[];
  matchedReports: Report[];
  activeUserReportTitle?: string | null;
  initialQuery: string;
  initialType: FilterType;
  initialCategory: FilterCategory;
  feedError?: boolean;
}

const CATEGORY_OPTIONS: readonly FilterCategory[] = [
  "Semua",
  ...REPORT_CATEGORIES,
];

function parseValidType(raw: string | null): FilterType {
  if (raw === "lost" || raw === "found") {
    return raw;
  }
  return "all";
}

function parseValidCategory(raw: string | null): FilterCategory {
  if (raw && (REPORT_CATEGORIES as readonly string[]).includes(raw)) {
    return raw as ReportCategory;
  }
  return "Semua";
}

function buildHomeUrl(
  q: string,
  type: FilterType,
  category: FilterCategory
): string {
  const params = new URLSearchParams();
  const trimmedQ = q.trim();
  if (trimmedQ) {
    params.set("q", trimmedQ);
  }
  if (type !== "all") {
    params.set("type", type);
  }
  if (category !== "Semua") {
    params.set("category", category);
  }
  const queryString = params.toString();
  return queryString ? `/?${queryString}` : "/";
}

function TypeBadge({ type }: { type: Report["type"] }) {
  const isLost = type === "lost";
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full font-display text-[11px] leading-4 font-semibold whitespace-nowrap ${
        isLost
          ? "bg-lost-soft text-on-lost-soft"
          : "bg-found-soft text-on-found-soft"
      }`}
    >
      {isLost ? "Hilang" : "Temuan"}
    </span>
  );
}

function ResolvedBadge() {
  return (
    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-returned-soft text-on-returned-soft font-display text-[11px] leading-4 font-semibold whitespace-nowrap">
      Sudah Kembali
    </span>
  );
}

export function FeedGridSkeleton() {
  return (
    <div
      aria-label="Memuat laporan..."
      className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 md:gap-5"
    >
      {Array.from({ length: 6 }).map((_, index) => (
        <div
          key={index}
          className="flex flex-row md:flex-col rounded-2xl bg-surface border border-outline overflow-hidden animate-pulse"
        >
          <div className="w-24 h-24 m-3 mr-0 rounded-xl md:m-0 md:rounded-none md:w-full md:h-auto md:aspect-[4/3] bg-surface-muted shrink-0" />
          <div className="flex-1 p-3 md:p-4 flex flex-col justify-between gap-3">
            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between gap-2">
                <div className="h-5 w-16 rounded-full bg-surface-muted" />
                <div className="h-3.5 w-20 rounded bg-surface-muted" />
              </div>
              <div className="h-4 w-4/5 rounded bg-surface-muted" />
              <div className="h-4 w-3/5 rounded bg-surface-muted md:hidden" />
            </div>
            <div className="h-3.5 w-2/3 rounded bg-surface-muted" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function HomeFeed({
  reports,
  matchedReports,
  activeUserReportTitle = null,
  initialQuery,
  initialType,
  initialCategory,
  feedError = false,
}: HomeFeedProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const [searchInput, setSearchInput] = useState(initialQuery);
  const [selectedType, setSelectedType] = useState<FilterType>(initialType);
  const [selectedCategory, setSelectedCategory] =
    useState<FilterCategory>(initialCategory);

  const debounceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearDebounce = () => {
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
      debounceTimerRef.current = null;
    }
  };

  useEffect(() => {
    return () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    const handlePopState = () => {
      const params = new URLSearchParams(window.location.search);
      setSearchInput(params.get("q") ?? "");
      setSelectedType(parseValidType(params.get("type")));
      setSelectedCategory(parseValidCategory(params.get("category")));
    };

    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  const navigateWithFilters = (
    nextQ: string,
    nextType: FilterType,
    nextCategory: FilterCategory
  ) => {
    const targetUrl = buildHomeUrl(nextQ, nextType, nextCategory);
    startTransition(() => {
      router.replace(targetUrl, { scroll: false });
    });
  };

  const handleSearchChange = (value: string) => {
    setSearchInput(value);
    clearDebounce();

    debounceTimerRef.current = setTimeout(() => {
      navigateWithFilters(value, selectedType, selectedCategory);
    }, 400);
  };

  const handleClearSearch = () => {
    clearDebounce();
    setSearchInput("");
    navigateWithFilters("", selectedType, selectedCategory);
  };

  const handleToggleType = (targetType: "lost" | "found") => {
    clearDebounce();
    const nextType: FilterType =
      selectedType === targetType ? "all" : targetType;
    setSelectedType(nextType);
    navigateWithFilters(searchInput, nextType, selectedCategory);
  };

  const handleSelectCategory = (category: FilterCategory) => {
    clearDebounce();
    setSelectedCategory(category);
    navigateWithFilters(searchInput, selectedType, category);
  };

  const handleResetFilters = () => {
    clearDebounce();
    setSearchInput("");
    setSelectedType("all");
    setSelectedCategory("Semua");
    navigateWithFilters("", "all", "Semua");
  };

  const hasActiveFilters =
    Boolean(searchInput.trim()) ||
    selectedType !== "all" ||
    selectedCategory !== "Semua";

  return (
    <div className="flex flex-col gap-6 md:gap-8">
      {/* Search & Filter Controls */}
      <section aria-label="Pencarian dan filter" className="flex flex-col gap-3.5">
        <div className="flex flex-col md:flex-row items-stretch md:items-center gap-3">
          {/* Search Bar */}
          <form
            role="search"
            onSubmit={(e) => {
              e.preventDefault();
              clearDebounce();
              navigateWithFilters(searchInput, selectedType, selectedCategory);
            }}
            className="flex-1 flex items-center rounded-xl bg-surface border border-outline shadow-sm focus-within:border-primary focus-within:ring-2 focus-within:ring-primary-tint transition-colors duration-150"
          >
            <Search
              className="w-5 h-5 text-on-surface-muted ml-3.5 shrink-0 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="text"
              inputMode="search"
              maxLength={100}
              aria-label="Cari barang hilang atau temuan"
              placeholder="Cari barang hilang atau temuan..."
              value={searchInput}
              onChange={(e) => handleSearchChange(e.target.value)}
              className="w-full bg-transparent border-0 py-3 pl-2.5 pr-3 text-sm text-foreground placeholder:text-on-surface-muted/80 focus:outline-none"
            />
            {searchInput.length > 0 ? (
              <button
                type="button"
                onClick={handleClearSearch}
                aria-label="Hapus kata kunci pencarian"
                className="mr-2 p-1.5 rounded-lg text-on-surface-muted hover:text-foreground hover:bg-surface-muted transition-colors duration-150 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            ) : null}
          </form>

          {/* Type Quick-Filter Buttons */}
          <div className="grid grid-cols-2 md:flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              aria-pressed={selectedType === "lost"}
              onClick={() => handleToggleType("lost")}
              className={`inline-flex items-center justify-center gap-2 px-3.5 md:px-4 py-2.5 md:py-3 rounded-xl border font-display text-sm font-semibold shadow-sm transition-all duration-150 whitespace-nowrap cursor-pointer ${
                selectedType === "lost"
                  ? "border-lost-accent/50 bg-lost-soft text-on-lost-soft"
                  : "border-outline bg-surface text-foreground hover:bg-surface-muted"
              }`}
            >
              <AlertCircle
                className="w-[18px] h-[18px] text-lost-accent shrink-0"
                aria-hidden="true"
              />
              <span>Barang Hilang</span>
            </button>

            <button
              type="button"
              aria-pressed={selectedType === "found"}
              onClick={() => handleToggleType("found")}
              className={`inline-flex items-center justify-center gap-2 px-3.5 md:px-4 py-2.5 md:py-3 rounded-xl border font-display text-sm font-semibold shadow-sm transition-all duration-150 whitespace-nowrap cursor-pointer ${
                selectedType === "found"
                  ? "border-[#BFDBFE] bg-[#EFF6FF] text-primary"
                  : "border-outline bg-surface text-foreground hover:bg-surface-muted"
              }`}
            >
              <CheckCircle2
                className="w-[18px] h-[18px] text-primary shrink-0"
                aria-hidden="true"
              />
              <span>Barang Temuan</span>
            </button>
          </div>
        </div>

        {/* Category Filter Chips (Horizontal Scrollable on Mobile) */}
        <div className="-mx-4 px-4 md:mx-0 md:px-0">
          <div
            role="group"
            aria-label="Filter kategori barang"
            className="flex items-center gap-2 overflow-x-auto md:flex-wrap pb-1 md:pb-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {CATEGORY_OPTIONS.map((category) => {
              const isSelected = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => handleSelectCategory(category)}
                  className={`shrink-0 inline-flex items-center justify-center px-4 py-2 rounded-full font-display text-[13px] leading-[18px] whitespace-nowrap transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                    isSelected
                      ? "bg-primary text-on-primary font-semibold shadow-sm"
                      : "bg-surface border border-outline text-on-surface-muted font-medium hover:text-foreground hover:bg-surface-muted"
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Semi-Automatic Matching Section */}
      {matchedReports.length > 0 ? (
        <section
          aria-labelledby="heading-matches"
          className="rounded-2xl bg-[#EFF6FF] border border-[#BFDBFE] p-4 md:p-5 flex flex-col gap-3.5"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex flex-col gap-0.5 min-w-0">
              <div className="flex items-center gap-2">
                <Sparkles
                  className="w-5 h-5 text-primary shrink-0"
                  aria-hidden="true"
                />
                <h2
                  id="heading-matches"
                  className="font-display text-lg md:text-xl leading-7 font-bold text-foreground"
                >
                  Mungkin ini yang kamu cari?
                </h2>
              </div>
              {activeUserReportTitle ? (
                <p className="text-xs md:text-[13px] text-on-surface-muted truncate">
                  Berdasarkan laporan aktifmu:{" "}
                  <span className="font-medium text-foreground">
                    {activeUserReportTitle}
                  </span>
                </p>
              ) : null}
            </div>
            <span className="shrink-0 inline-flex items-center px-2.5 py-1 rounded-full bg-surface border border-[#BFDBFE] font-display text-xs font-semibold text-primary tabular-nums">
              {matchedReports.length} Cocok
            </span>
          </div>

          {/* Mobile: Horizontal Scroll; Desktop: 3-column Grid */}
          <div className="-mx-1 px-1 flex items-stretch gap-3 overflow-x-auto pb-1 snap-x snap-mandatory [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:mx-0 md:px-0 md:pb-0 md:grid md:grid-cols-2 lg:grid-cols-3 md:gap-4 md:overflow-visible">
            {matchedReports.map((item) => (
              <Link
                key={item.id}
                href={`/item/${item.id}`}
                className="group w-64 sm:w-72 md:w-auto shrink-0 snap-start flex flex-col h-full rounded-xl bg-surface border border-[#BFDBFE] p-3.5 gap-3 hover:border-primary hover:shadow-sm transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                <div className="flex items-start gap-3">
                  <div className="relative w-14 h-14 rounded-lg overflow-hidden bg-surface-muted shrink-0 border border-outline-subtle">
                    {item.image_url ? (
                      <Image
                        src={item.image_url}
                        alt={item.title}
                        fill
                        sizes="56px"
                        className="object-cover"
                      />
                    ) : (
                      <CategoryPlaceholder
                        category={item.category}
                        className="w-full h-full"
                        iconClassName="w-6 h-6"
                      />
                    )}
                  </div>
                  <div className="flex-1 min-w-0 flex flex-col gap-1">
                    <div className="flex items-center justify-between gap-1.5">
                      <TypeBadge type={item.type} />
                      <span className="text-[11px] font-medium text-on-surface-muted truncate">
                        {item.category}
                      </span>
                    </div>
                    <h3 className="font-display text-sm leading-5 font-semibold text-foreground line-clamp-2 group-hover:text-primary transition-colors">
                      {item.title}
                    </h3>
                  </div>
                </div>

                <div className="mt-auto pt-2 border-t border-[#EFF6FF] flex items-center gap-1.5 text-xs text-on-surface-muted">
                  <MapPin
                    className="w-3.5 h-3.5 text-primary shrink-0"
                    aria-hidden="true"
                  />
                  <span className="truncate">{item.location}</span>
                  <span aria-hidden="true">•</span>
                  <span className="shrink-0 tabular-nums">
                    {formatRelativeTime(item.created_at)}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </section>
      ) : null}

      {/* Main Feed Section: Laporan Terbaru */}
      <section aria-labelledby="heading-feed" className="flex flex-col gap-4">
        <div className="flex items-center justify-between gap-3">
          <h2
            id="heading-feed"
            className="font-display text-lg md:text-xl leading-7 font-bold text-foreground"
          >
            Laporan Terbaru
          </h2>
          <span className="text-xs md:text-sm text-on-surface-muted tabular-nums">
            {isPending
              ? "Memuat..."
              : `Menampilkan ${reports.length} laporan`}
          </span>
        </div>

        {feedError ? (
          <div className="rounded-2xl bg-lost-soft border border-lost-accent/30 px-4 py-3 text-sm text-on-lost-soft">
            Gagal memuat daftar laporan terbaru. Silakan muat ulang halaman.
          </div>
        ) : null}

        {isPending ? (
          <FeedGridSkeleton />
        ) : reports.length === 0 ? (
          <div className="rounded-2xl bg-surface border border-outline py-12 px-6 text-center flex flex-col items-center gap-3 shadow-sm">
            <div className="w-12 h-12 rounded-2xl bg-surface-muted flex items-center justify-center text-on-surface-muted">
              <SearchX className="w-6 h-6" aria-hidden="true" />
            </div>
            <div className="flex flex-col gap-1 max-w-sm">
              <h3 className="font-display text-base font-bold text-foreground">
                {hasActiveFilters
                  ? "Belum ada laporan yang cocok"
                  : "Belum ada laporan saat ini"}
              </h3>
              <p className="text-sm text-on-surface-muted">
                {hasActiveFilters
                  ? "Coba ubah kata kunci pencarian atau pilih kategori lain."
                  : "Jadilah yang pertama melaporkan barang hilang atau temuan di kampus."}
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
              <Link
                href="/report/new"
                className="inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-xl bg-primary text-on-primary font-display text-sm font-semibold shadow-sm hover:opacity-95 active:scale-[0.98] transition-all duration-150"
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
                <span>Belum ketemu? Buat Laporan Sekarang</span>
              </Link>
              {hasActiveFilters ? (
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="inline-flex items-center justify-center px-4 py-2.5 rounded-xl bg-surface border border-outline text-foreground font-display text-sm font-semibold hover:bg-surface-muted transition-colors duration-150 cursor-pointer"
                >
                  Reset Filter
                </button>
              ) : null}
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 md:gap-5 items-stretch">
            {reports.map((report) => (
              <Link
                key={report.id}
                href={`/item/${report.id}`}
                className="group block h-full rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
              >
                <article className="flex flex-row md:flex-col h-full rounded-2xl bg-surface border border-outline shadow-[0_1px_3px_rgba(15,23,42,0.04)] overflow-hidden group-hover:border-primary/40 group-hover:shadow-[0_6px_20px_rgba(15,23,42,0.07)] transition-all duration-150">
                  {/* Thumbnail: square left on mobile, 4:3 top on tablet/desktop */}
                  <div className="relative w-24 h-24 m-3 mr-0 rounded-xl md:m-0 md:rounded-none md:w-full md:h-auto md:aspect-[4/3] shrink-0 overflow-hidden bg-surface-muted">
                    {report.image_url ? (
                      <Image
                        src={report.image_url}
                        alt={report.title}
                        fill
                        sizes="(max-width: 768px) 96px, (max-width: 1024px) 50vw, 33vw"
                        className="object-cover group-hover:scale-[1.02] transition-transform duration-200"
                      />
                    ) : (
                      <CategoryPlaceholder
                        category={report.category}
                        className="w-full h-full"
                        iconClassName="w-7 h-7 md:w-10 md:h-10"
                      />
                    )}
                  </div>

                  {/* Card Body */}
                  <div className="flex-1 min-w-0 p-3 md:p-4 flex flex-col justify-between gap-2.5">
                    <div className="flex flex-col gap-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <TypeBadge type={report.type} />
                          {report.status === "resolved" ? (
                            <ResolvedBadge />
                          ) : null}
                        </div>
                        <span className="text-[11px] md:text-xs font-medium text-on-surface-muted truncate">
                          {report.category}
                        </span>
                      </div>

                      <h3 className="font-display text-[15px] md:text-base leading-snug font-semibold text-foreground line-clamp-2 group-hover:text-primary transition-colors">
                        {report.title}
                      </h3>
                    </div>

                    <div className="flex items-center gap-1.5 text-xs text-on-surface-muted md:pt-2.5 md:border-t md:border-outline-subtle">
                      <MapPin
                        className="w-3.5 h-3.5 shrink-0 text-on-surface-muted"
                        aria-hidden="true"
                      />
                      <span className="truncate">{report.location}</span>
                      <span aria-hidden="true">•</span>
                      <span className="shrink-0 tabular-nums">
                        {formatRelativeTime(report.created_at)}
                      </span>
                    </div>
                  </div>
                </article>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
