import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { AppNav } from "@/components/AppNav";
import {
  FeedGridSkeleton,
  HomeFeed,
  type FilterCategory,
  type FilterType,
} from "@/components/HomeFeed";
import { UserAvatar } from "@/components/profile/user-avatar";
import { createClient } from "@/lib/supabase/server";
import { extractMatchKeywords, sanitizeSearchQuery } from "@/lib/utils";
import {
  REPORT_CATEGORIES,
  type Report,
  type ReportCategory,
} from "@/types/database";

type RawSearchParams = {
  q?: string | string[];
  type?: string | string[];
  category?: string | string[];
};

interface HomePageProps {
  searchParams: Promise<RawSearchParams>;
}

const REPORT_SELECT_COLUMNS =
  "id, user_id, type, title, category, location, event_date, description, image_url, status, created_at";

function getSingleParam(value: string | string[] | undefined): string {
  if (Array.isArray(value)) {
    return value[0] ?? "";
  }
  return value ?? "";
}

function parseFilterType(rawType: string): FilterType {
  if (rawType === "lost" || rawType === "found") {
    return rawType;
  }
  return "all";
}

function parseFilterCategory(rawCategory: string): FilterCategory {
  if ((REPORT_CATEGORIES as readonly string[]).includes(rawCategory)) {
    return rawCategory as ReportCategory;
  }
  return "Semua";
}

function GolekInBrandMark() {
  return (
    <Link
      href="/"
      className="flex items-center gap-2.5 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
    >
      <svg
        width="32"
        height="32"
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <rect width="32" height="32" rx="10" fill="#2563EB" />
        <circle
          cx="14.5"
          cy="14.5"
          r="5.5"
          stroke="#FFFFFF"
          strokeWidth="2.5"
        />
        <path
          d="M18.5 18.5L23 23"
          stroke="#FFFFFF"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <circle cx="14.5" cy="14.5" r="1.75" fill="#FFFFFF" />
      </svg>
      <span className="font-display text-xl leading-7 tracking-[-0.3px] font-bold text-foreground">
        Golek-In
      </span>
    </Link>
  );
}

async function HomeContent({
  searchParams,
}: {
  searchParams: Promise<RawSearchParams>;
}) {
  await connection();

  const resolvedParams = await searchParams;
  const rawQuery = getSingleParam(resolvedParams.q).trim().slice(0, 100);
  const activeType = parseFilterType(getSingleParam(resolvedParams.type));
  const activeCategory = parseFilterCategory(
    getSingleParam(resolvedParams.category)
  );

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name, avatar_url")
    .eq("id", user.id)
    .maybeSingle();

  const fullName =
    profile?.full_name ??
    (typeof user.user_metadata?.full_name === "string"
      ? user.user_metadata.full_name
      : null) ??
    (typeof user.user_metadata?.name === "string"
      ? user.user_metadata.name
      : null) ??
    "Profil";

  const avatarUrl =
    profile?.avatar_url ??
    (typeof user.user_metadata?.avatar_url === "string"
      ? user.user_metadata.avatar_url
      : null) ??
    (typeof user.user_metadata?.picture === "string"
      ? user.user_metadata.picture
      : null);

  // 1. Semi-automatic matching ("Mungkin ini yang kamu cari?")
  let matchedReports: Report[] = [];
  let activeUserReportTitle: string | null = null;

  const { data: latestUserReport } = await supabase
    .from("reports")
    .select("id, type, title, category, location")
    .eq("user_id", user.id)
    .eq("status", "active")
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (latestUserReport) {
    activeUserReportTitle = latestUserReport.title;
    const oppositeType = latestUserReport.type === "lost" ? "found" : "lost";
    const keywords = extractMatchKeywords(
      latestUserReport.title,
      latestUserReport.location
    );

    const orConditions = [
      `category.eq.${latestUserReport.category}`,
      ...keywords.flatMap((kw) => [
        `title.ilike.%${kw}%`,
        `location.ilike.%${kw}%`,
      ]),
    ];

    const { data: matches } = await supabase
      .from("reports")
      .select(REPORT_SELECT_COLUMNS)
      .eq("type", oppositeType)
      .eq("status", "active")
      .neq("user_id", user.id)
      .or(orConditions.join(","))
      .order("created_at", { ascending: false })
      .limit(5);

    matchedReports = matches ?? [];
  }

  // 2. Main Feed ("Laporan Terbaru")
  let feedQuery = supabase
    .from("reports")
    .select(REPORT_SELECT_COLUMNS)
    .order("created_at", { ascending: false });

  if (activeType === "lost" || activeType === "found") {
    feedQuery = feedQuery.eq("type", activeType);
  }

  if (activeCategory !== "Semua") {
    feedQuery = feedQuery.eq("category", activeCategory);
  }

  const sanitizedQuery = sanitizeSearchQuery(rawQuery);
  if (sanitizedQuery.length > 0) {
    feedQuery = feedQuery.or(
      `title.ilike.%${sanitizedQuery}%,location.ilike.%${sanitizedQuery}%,description.ilike.%${sanitizedQuery}%`
    );
  }

  const { data: reports, error: feedError } = await feedQuery;

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <AppNav avatarUrl={avatarUrl} fullName={fullName} />

      {/* Mobile Compact Header (< 768px) */}
      <header className="md:hidden sticky top-0 z-20 bg-background/95 backdrop-blur-sm border-b border-outline-subtle px-4 py-3 flex items-center justify-between">
        <GolekInBrandMark />
        <Link
          href="/profile"
          aria-label="Buka halaman profil"
          className="rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
        >
          <UserAvatar
            avatarUrl={avatarUrl}
            fullName={fullName}
            sizeClassName="w-9 h-9"
            sizes="36px"
          />
        </Link>
      </header>

      <main className="flex-1 w-full max-w-5xl mx-auto px-4 md:px-6 pt-4 md:pt-8 pb-28 md:pb-12">
        <HomeFeed
          reports={reports ?? []}
          matchedReports={matchedReports}
          activeUserReportTitle={activeUserReportTitle}
          initialQuery={rawQuery}
          initialType={activeType}
          initialCategory={activeCategory}
          feedError={Boolean(feedError)}
        />
      </main>
    </div>
  );
}

function HomePageFallback() {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <AppNav />

      <header className="md:hidden sticky top-0 z-20 bg-background/95 border-b border-outline-subtle px-4 py-3 flex items-center justify-between">
        <GolekInBrandMark />
        <div className="w-9 h-9 rounded-full bg-surface-muted animate-pulse" />
      </header>

      <main className="flex-1 w-full max-w-5xl mx-auto px-4 md:px-6 pt-4 md:pt-8 pb-28 md:pb-12 flex flex-col gap-6 md:gap-8">
        <div className="flex flex-col gap-3.5 animate-pulse">
          <div className="flex flex-col md:flex-row gap-3">
            <div className="h-12 flex-1 rounded-xl bg-surface border border-outline" />
            <div className="grid grid-cols-2 md:flex gap-2.5">
              <div className="h-12 md:w-36 rounded-xl bg-surface border border-outline" />
              <div className="h-12 md:w-36 rounded-xl bg-surface border border-outline" />
            </div>
          </div>
          <div className="flex gap-2 overflow-hidden">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div
                key={idx}
                className="h-9 w-24 shrink-0 rounded-full bg-surface border border-outline"
              />
            ))}
          </div>
        </div>

        <FeedGridSkeleton />
      </main>
    </div>
  );
}

export default function HomePage({ searchParams }: HomePageProps) {
  return (
    <Suspense fallback={<HomePageFallback />}>
      <HomeContent searchParams={searchParams} />
    </Suspense>
  );
}
