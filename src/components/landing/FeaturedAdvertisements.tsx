"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, ChevronLeft, ChevronRight, ExternalLink, Megaphone, Pause, Play, Sparkles } from "lucide-react";
import { AdvertisementImageCarousel } from "@/components/advertising/AdvertisementImageCarousel";
import { advertisingService } from "@/services/advertising.service";
import type { Advertisement } from "@/types/advertising.types";

type FeaturedAdvertisementsProps = {
  variant?: "landing" | "dashboard";
};

function SponsoredBadge({ subtle = false }: { subtle?: boolean }) {
  return (
    <span
      className={`inline-flex w-fit items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.12em] ${
        subtle
          ? "border-[var(--border-color)] bg-[var(--surface-muted)] text-[var(--muted-foreground)]"
          : "border-[#c9a84c]/35 bg-[#c9a84c]/10 text-[var(--color-primary)]"
      }`}
    >
      <Megaphone size={11} aria-hidden="true" />
      Sponsored
    </span>
  );
}

function BusinessByline({ ad }: { ad: Advertisement }) {
  const businessName = ad.business?.name || "Community business";
  const initial = businessName.trim().charAt(0).toUpperCase() || "B";

  return (
    <div className="flex min-w-0 items-center gap-2.5">
      <span className="flex size-9 shrink-0 items-center justify-center rounded-full border border-[#c9a84c]/30 bg-[#c9a84c]/10 text-sm font-semibold text-[var(--color-primary)]">
        {initial}
      </span>
      <div className="min-w-0">
        {ad.business ? (
          <Link
            href={`/catalogue/${ad.business.id}`}
            className="block truncate text-sm font-semibold text-[var(--foreground)] transition-colors hover:text-[var(--color-primary)]"
          >
            {businessName}
          </Link>
        ) : (
          <span className="block truncate text-sm font-semibold text-[var(--foreground)]">
            {businessName}
          </span>
        )}
        <span className="block truncate text-xs text-[var(--muted-foreground)]">
          {ad.business?.category || "Featured offer"}
        </span>
      </div>
    </div>
  );
}

function AdvertisementVisual({ ad }: { ad: Advertisement }) {
  const youtubeId = ad.youtube_embed_id;
  const imageUrls = youtubeId
    ? [`https://i.ytimg.com/vi/${encodeURIComponent(youtubeId)}/hqdefault.jpg`]
    : ad.media_type === "image"
      ? ad.media_urls?.filter((url) => url.trim()).length
        ? ad.media_urls.filter((url) => url.trim())
        : ad.media_url ? [ad.media_url] : []
      : [];
  const isVideo = ad.media_type === "video" || Boolean(youtubeId);
  const fallback = (
    <div className="absolute inset-0 overflow-hidden bg-[radial-gradient(ellipse_at_75%_25%,rgba(201,168,76,0.28),transparent_38%),linear-gradient(135deg,#151923_0%,#20241f_55%,#11141a_100%)]">
      <span className="ad-visual-orbit absolute -left-12 top-1/4 size-44 rounded-full bg-[#c9a84c]/20 blur-3xl" />
      <span className="ad-visual-orbit ad-visual-orbit--delay absolute -right-10 -top-14 size-52 rounded-full bg-[#6d8e86]/25 blur-3xl" />
      <span className="absolute inset-0 bg-gradient-to-br from-white/[0.04] via-transparent to-black/20" />
      <div className="relative z-10 flex h-full flex-col items-center justify-center gap-3 text-white">
        <span className="flex size-16 items-center justify-center rounded-2xl border border-white/15 bg-white/[0.07] shadow-xl backdrop-blur-sm">
          {isVideo ? <Play size={26} fill="currentColor" /> : <Sparkles size={26} />}
        </span>
        <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-white/75">
          {isVideo ? "Video promotion" : "Featured offer"}
        </span>
      </div>
    </div>
  );

  return (
    <div className="relative h-full w-full overflow-hidden bg-[#12151b]">
      <AdvertisementImageCarousel
        key={ad.id}
        urls={imageUrls}
        alt=""
        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 40vw"
        fallback={fallback}
      />
      {imageUrls.length > 0 && (
        <span className="absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-black/10" />
      )}
      {isVideo && imageUrls.length > 0 && (
        <span className="absolute inset-0 flex items-center justify-center">
          <span className="flex size-14 items-center justify-center rounded-full border border-white/45 bg-black/35 text-white shadow-lg backdrop-blur-sm transition-transform group-hover:scale-105">
            <Play size={23} fill="currentColor" aria-hidden="true" />
          </span>
        </span>
      )}
    </div>
  );
}

function PrimaryAdAction({ ad }: { ad: Advertisement }) {
  const className =
    "inline-flex items-center gap-2 rounded-xl bg-[#c9a84c] px-4 py-2.5 text-sm font-semibold text-[#17150f] transition hover:bg-[#d8ba67] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c9a84c]";
  const label = ad.cta_label?.trim() || "Explore offer";

  if (ad.target_url) {
    return (
      <a href={ad.target_url} target="_blank" rel="noopener noreferrer" className={className}>
        {label}
        <ExternalLink size={15} aria-hidden="true" />
      </a>
    );
  }

  return (
    <Link href={`/advertisements/${ad.id}`} className={className}>
      {label}
      <ArrowRight size={16} aria-hidden="true" />
    </Link>
  );
}

function AdvertisementLoadError({ onRetry }: { onRetry: () => void }) {
  return (
    <div
      role="alert"
      className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--border-color)] bg-[var(--surface)] p-4"
    >
      <p className="text-sm text-[var(--muted-foreground)]">
        Sponsored offers are temporarily unavailable.
      </p>
      <button
        type="button"
        onClick={onRetry}
        className="rounded-lg px-3 py-2 text-sm font-semibold text-[var(--color-primary)] transition hover:bg-[var(--surface-muted)]"
      >
        Try again
      </button>
    </div>
  );
}

function LandingHero({ ad }: { ad: Advertisement }) {
  return (
    <article className="group relative grid overflow-hidden rounded-[28px] border border-[var(--border-color)] bg-[var(--surface)] shadow-[0_20px_60px_rgba(0,0,0,0.12)] lg:grid-cols-[1.05fr_0.95fr]">
      <div className="relative isolate order-2 flex flex-col justify-center p-6 sm:p-9 lg:order-1 lg:p-12">
        <span className="ad-visual-orbit absolute -left-16 top-1/3 size-44 rounded-full bg-[#c9a84c]/10 blur-3xl" />
        <div className="relative z-10">
          <div className="flex flex-wrap items-center gap-2">
            <SponsoredBadge />
            {ad.is_featured && (
              <span className="rounded-full border border-[var(--border-color)] px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-[var(--muted-foreground)]">
                Featured
              </span>
            )}
          </div>
          <div className="mt-5">
            <BusinessByline ad={ad} />
          </div>
          <h3 className="mt-5 max-w-xl text-2xl font-semibold leading-tight tracking-tight text-[var(--foreground)] sm:text-3xl lg:text-[2.5rem]">
            {ad.title}
          </h3>
          {ad.caption && (
            <p className="mt-3 max-w-xl text-sm leading-6 text-[var(--muted-foreground)] sm:text-base">
              {ad.caption}
            </p>
          )}
          <div className="mt-7 flex flex-wrap items-center gap-3">
            <PrimaryAdAction ad={ad} />
            <Link
              href={`/advertisements/${ad.id}`}
              className="rounded-xl px-3 py-2.5 text-sm font-semibold text-[var(--muted-foreground)] transition hover:text-[var(--foreground)]"
            >
              View details
            </Link>
          </div>
        </div>
      </div>
      <Link
        href={`/advertisements/${ad.id}`}
        aria-label={`View advertisement: ${ad.title}`}
        className="group relative order-1 block aspect-[16/10] min-h-[220px] overflow-hidden bg-[#12151b] lg:order-2 lg:aspect-auto lg:min-h-[390px]"
      >
        <AdvertisementVisual ad={ad} />
        <span className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between bg-gradient-to-t from-black/65 to-transparent px-5 pb-5 pt-14 text-white">
          <span className="text-xs font-medium tracking-wide text-white/80">
            {ad.media_type === "video" || ad.youtube_embed_id ? "Watch promotion" : "Discover this offer"}
          </span>
          <ArrowRight size={18} aria-hidden="true" />
        </span>
      </Link>
    </article>
  );
}

function DashboardAdCard({ ad, wide = false }: { ad: Advertisement; wide?: boolean }) {
  const articleClassName = wide
    ? "group grid min-h-[172px] grid-cols-[104px_minmax(0,1fr)] overflow-hidden rounded-2xl border border-[var(--border-color)] bg-[var(--surface)] shadow-sm transition hover:border-[#c9a84c]/35 hover:shadow-md sm:grid-cols-[190px_minmax(0,1fr)]"
    : "group grid min-h-[158px] grid-cols-[104px_minmax(0,1fr)] overflow-hidden rounded-2xl border border-[var(--border-color)] bg-[var(--surface)] shadow-sm transition hover:border-[#c9a84c]/35 hover:shadow-md sm:grid-cols-[150px_minmax(0,1fr)]";

  return (
    <article className={articleClassName}>
      <Link
        href={`/advertisements/${ad.id}`}
        aria-label={`View advertisement: ${ad.title}`}
        className="group relative min-h-full overflow-hidden bg-[#12151b]"
      >
        <AdvertisementVisual ad={ad} />
        <span className="absolute left-2 top-2 rounded-full bg-black/55 px-2 py-1 text-[9px] font-bold uppercase tracking-wider text-white backdrop-blur-sm">
          Sponsored
        </span>
      </Link>
      <div
        className={`grid min-w-0 content-center p-3.5 sm:p-4 ${
          wide ? "sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center sm:gap-6" : ""
        }`}
      >
        <div className="min-w-0">
          <div className="flex min-w-0 items-center justify-between gap-2">
            <p className="truncate text-xs font-medium text-[var(--muted-foreground)]">
              {ad.business?.name || "Community business"}
            </p>
            <span className="hidden shrink-0 sm:inline-flex">
              <SponsoredBadge subtle />
            </span>
          </div>
          <h3 className="mt-2 line-clamp-2 text-sm font-semibold leading-snug text-[var(--foreground)] sm:text-base">
            <Link href={`/advertisements/${ad.id}`} className="transition-colors hover:text-[var(--color-primary)]">
              {ad.title}
            </Link>
          </h3>
          {ad.caption && (
            <p className="mt-1.5 line-clamp-2 text-xs leading-5 text-[var(--muted-foreground)] sm:text-sm">
              {ad.caption}
            </p>
          )}
        </div>
        <div className={`mt-3 ${wide ? "sm:mt-0" : ""}`}>
          <PrimaryAdAction ad={ad} />
        </div>
      </div>
    </article>
  );
}

export function FeaturedAdvertisements({
  variant = "landing",
}: FeaturedAdvertisementsProps) {
  const [ads, setAds] = useState<Advertisement[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [requestAttempt, setRequestAttempt] = useState(0);
  const [activeAdIndex, setActiveAdIndex] = useState(0);
  const [dashboardPage, setDashboardPage] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const [hasFocus, setHasFocus] = useState(false);
  const [isManuallyPaused, setIsManuallyPaused] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  useEffect(() => {
    let cancelled = false;

    advertisingService
      .carousel(10)
      .then((response) => {
        if (cancelled) return;
        if (!response.success) {
          console.error("Unable to load featured advertisements.", response.message);
          setAds([]);
          setLoadError(true);
          return;
        }
        const loadedAds = response.data?.advertisements ?? response.data?.ads ?? [];
        setAds(loadedAds);
        setActiveAdIndex(0);
        const dashboardPages = Math.ceil(loadedAds.length / 2);
        setDashboardPage(variant === "dashboard" && dashboardPages > 1
          ? Math.floor(Math.random() * dashboardPages)
          : 0);
      })
      .catch((error: unknown) => {
        if (cancelled) return;
        console.error("Unable to load featured advertisements.", error);
        setAds([]);
        setLoadError(true);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [requestAttempt, variant]);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updatePreference = () => setPrefersReducedMotion(mediaQuery.matches);
    updatePreference();
    mediaQuery.addEventListener("change", updatePreference);
    return () => mediaQuery.removeEventListener("change", updatePreference);
  }, []);

  useEffect(() => {
    if (
      variant !== "landing" ||
      loading ||
      ads.length < 2 ||
      isHovered ||
      hasFocus ||
      isManuallyPaused ||
      prefersReducedMotion
    ) {
      return;
    }

    const timer = window.setInterval(() => {
      setActiveAdIndex((index) => (index + 1) % ads.length);
    }, 8000);
    return () => window.clearInterval(timer);
  }, [ads.length, hasFocus, isHovered, isManuallyPaused, loading, prefersReducedMotion, variant]);

  const retry = () => {
    setLoading(true);
    setLoadError(false);
    setIsManuallyPaused(false);
    setRequestAttempt((attempt) => attempt + 1);
  };

  const dashboardPageCount = Math.ceil(ads.length / 2);
  const dashboardAds = ads.slice(dashboardPage * 2, dashboardPage * 2 + 2);

  if (!loading && ads.length === 0 && !loadError) return null;

  if (variant === "dashboard") {
    return (
      <section
        className="w-full py-4 sm:py-6"
        aria-labelledby="dashboard-featured-ads"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        onFocusCapture={() => setHasFocus(true)}
        onBlurCapture={(event) => {
          if (!(event.relatedTarget instanceof Node) || !event.currentTarget.contains(event.relatedTarget)) {
            setHasFocus(false);
          }
        }}
      >
        <div className="mx-auto max-w-7xl">
          <header className="mb-4 flex items-end justify-between gap-4">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--color-primary)]">
                Sponsored for you
              </p>
              <h2
                id="dashboard-featured-ads"
                className="mt-1 text-lg font-semibold text-[var(--foreground)] sm:text-xl"
              >
                Offers from our community
              </h2>
            </div>
            <Link
              href="/advertisements"
              className="shrink-0 text-sm font-semibold text-[var(--muted-foreground)] transition-colors hover:text-[var(--color-primary)]"
            >
              Explore all
            </Link>
          </header>
          {loading ? (
            <div className="h-40 animate-pulse rounded-2xl bg-[var(--surface-muted)]" />
          ) : loadError ? (
            <AdvertisementLoadError onRetry={retry} />
          ) : (
            <>
              <div className={`grid gap-3 ${dashboardAds.length > 1 ? "md:grid-cols-2" : ""}`}>
                {dashboardAds.map((ad) => (
                  <DashboardAdCard
                    key={ad.id}
                    ad={ad}
                    wide={dashboardAds.length === 1}
                  />
                ))}
              </div>
              {dashboardPageCount > 1 && (
                <div className="mt-4 flex items-center justify-center gap-4">
                  <button
                    type="button"
                    onClick={() => setDashboardPage((page) => page - 1)}
                    disabled={dashboardPage === 0}
                    aria-label="Previous sponsored offers"
                    className="rounded-full border border-[var(--border-color)] bg-[var(--surface)] p-2 text-[var(--foreground)] transition hover:border-[#c9a84c]/50 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <ChevronLeft size={18} />
                  </button>
                  <span className="text-xs text-[var(--muted-foreground)]">Offers {dashboardPage + 1} of {dashboardPageCount}</span>
                  <button
                    type="button"
                    onClick={() => setDashboardPage((page) => Math.min(dashboardPageCount - 1, page + 1))}
                    disabled={dashboardPage >= dashboardPageCount - 1}
                    aria-label="Next sponsored offers"
                    className="rounded-full border border-[var(--border-color)] bg-[var(--surface)] p-2 text-[var(--foreground)] transition hover:border-[#c9a84c]/50 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <ChevronRight size={18} />
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </section>
    );
  }

  return (
    <section
      className="relative overflow-hidden bg-[var(--surface-muted)] py-14 sm:py-18 lg:py-20"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onFocusCapture={() => setHasFocus(true)}
      onBlurCapture={(event) => {
        if (!(event.relatedTarget instanceof Node) || !event.currentTarget.contains(event.relatedTarget)) {
          setHasFocus(false);
        }
      }}
    >
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <header className="mb-7 flex flex-wrap items-end justify-between gap-4 sm:mb-9">
          <div className="max-w-2xl">
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[var(--color-primary)]">
              Sponsored spotlight
            </p>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight text-[var(--foreground)] sm:text-3xl">
              Discover offers from our community
            </h2>
            <p className="mt-2 max-w-xl text-sm leading-6 text-[var(--muted-foreground)] sm:text-base">
              Meet the businesses building, creating, and serving across our community.
            </p>
          </div>
          <Link
            href="/advertisements"
            className="inline-flex shrink-0 items-center gap-2 rounded-xl border border-[var(--border-color)] bg-[var(--surface)] px-4 py-2.5 text-sm font-semibold text-[var(--foreground)] transition hover:border-[#c9a84c]/50 hover:text-[var(--color-primary)]"
          >
            Explore all offers
            <ArrowRight size={15} aria-hidden="true" />
          </Link>
        </header>
        {loading ? (
          <div className="h-[360px] animate-pulse rounded-[28px] bg-[var(--surface)]" />
        ) : loadError ? (
          <AdvertisementLoadError onRetry={retry} />
        ) : (
          <div>
            <LandingHero ad={ads[activeAdIndex] ?? ads[0]} />
            {ads.length > 1 && (
              <div className="mt-4 flex items-center justify-center gap-4">
                <button
                  type="button"
                  onClick={() => {
                    setActiveAdIndex((index) => (index - 1 + ads.length) % ads.length);
                    setIsManuallyPaused(true);
                  }}
                  aria-label="Previous sponsored offer"
                  className="rounded-full border border-[var(--border-color)] bg-[var(--surface)] p-2 text-[var(--foreground)] transition hover:border-[#c9a84c]/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c9a84c]"
                >
                  <ChevronLeft size={20} />
                </button>
                <span className="min-w-16 text-center text-sm font-medium text-[var(--muted-foreground)]">
                  {activeAdIndex + 1} / {ads.length}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setActiveAdIndex((index) => (index + 1) % ads.length);
                    setIsManuallyPaused(true);
                  }}
                  aria-label="Next sponsored offer"
                  className="rounded-full border border-[var(--border-color)] bg-[var(--surface)] p-2 text-[var(--foreground)] transition hover:border-[#c9a84c]/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c9a84c]"
                >
                  <ChevronRight size={20} />
                </button>
                {!prefersReducedMotion && (
                  <button
                    type="button"
                    onClick={() => setIsManuallyPaused((paused) => !paused)}
                    aria-label={isManuallyPaused ? "Resume automatic sponsored offers" : "Pause automatic sponsored offers"}
                    aria-pressed={isManuallyPaused}
                    className="rounded-full border border-[var(--border-color)] bg-[var(--surface)] p-2 text-[var(--foreground)] transition hover:border-[#c9a84c]/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c9a84c]"
                  >
                    {isManuallyPaused ? <Play size={17} /> : <Pause size={17} />}
                  </button>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
