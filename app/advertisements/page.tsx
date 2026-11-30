'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, ChevronLeft, ChevronRight, Megaphone } from 'lucide-react';
import { AdvertisementImageCarousel } from '@/components/advertising/AdvertisementImageCarousel';
import { LandingTopbar } from '@/components/LandingTopbar';
import { Footer } from '@/components/shared/Footer';
import { advertisingService } from '@/services/advertising.service';
import type { Advertisement, AdvertisementPagination } from '@/types/advertising.types';

const PAGE_SIZE = 12;

function getErrorMessage(error: unknown): string {
  if (error instanceof Error && error.message.trim()) return error.message;
  return 'Advertisements could not be loaded. Please try again.';
}

export default function AdvertisementsPage() {
  const [ads, setAds] = useState<Advertisement[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState<AdvertisementPagination | null>(null);
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    let cancelled = false;
    void advertisingService.browse({ page, per_page: PAGE_SIZE }).then((res) => {
      if (cancelled) return;
      if (!res.success) throw new Error(res.message || 'Advertisements could not be loaded.');
      setAds(res.data?.advertisements ?? res.data?.ads ?? []);
      setPagination(res.data?.pagination ?? null);
      setError(null);
    }).catch((loadError: unknown) => {
      if (cancelled) return;
      setAds([]);
      setPagination(null);
      setError(getErrorMessage(loadError));
    }).finally(() => {
      if (!cancelled) setLoading(false);
    });

    return () => { cancelled = true; };
  }, [page, retryCount]);

  const goToPage = (nextPage: number) => {
    setLoading(true);
    setError(null);
    setPage(nextPage);
  };

  const hasPreviousPage = page > 1;
  const hasNextPage = pagination ? page < pagination.last_page : ads.length === PAGE_SIZE;
  const firstItem = pagination?.total ? (page - 1) * PAGE_SIZE + 1 : 0;
  const lastItem = pagination ? Math.min(page * PAGE_SIZE, pagination.total) : page * PAGE_SIZE;

  return (
    <div className="min-h-screen bg-[#f8f8f8]">
      <LandingTopbar />
      <main className="mx-auto max-w-7xl px-4 pb-20 pt-24 sm:px-6 lg:px-8">
        <header className="mb-8 max-w-2xl">
          <p className="mb-2 text-xs font-bold uppercase tracking-[0.18em] text-[#B8962E]">Business promotions</p>
          <h1 className="text-3xl font-bold text-gray-900 sm:text-4xl">Discover advertisements</h1>
          <p className="mt-3 text-sm leading-relaxed text-gray-500">Explore approved offers and meet the businesses behind them.</p>
        </header>
        {loading ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{Array.from({ length: PAGE_SIZE }, (_, index) => <div key={index} className="aspect-[4/5] animate-pulse rounded-2xl bg-gray-200" />)}</div>
        ) : error ? (
          <div role="alert" className="rounded-2xl border border-red-200 bg-red-50 p-5 text-sm text-red-800">
            <p className="font-semibold">Sponsored offers couldn’t be loaded.</p>
            <p className="mt-1">{error}</p>
            <button type="button" onClick={() => { setLoading(true); setRetryCount((count) => count + 1); }} className="mt-3 rounded-lg bg-white px-3 py-2 font-semibold text-red-800 ring-1 ring-red-200 hover:bg-red-100">
              Try again
            </button>
          </div>
        ) : ads.length === 0 ? (
          <div className="rounded-2xl border border-gray-200 bg-white py-20 text-center"><Megaphone className="mx-auto mb-3 text-gray-300" size={36} /><p className="font-bold text-gray-700">No advertisements published yet</p></div>
        ) : (
          <>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {ads.map((ad) => (
                <article key={ad.id} className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
                  <Link href={`/advertisements/${ad.id}`} aria-label={`View advertisement: ${ad.title}`} className="relative block aspect-[4/3] overflow-hidden bg-gray-100">
                    <AdvertisementImageCarousel
                      key={ad.id}
                      urls={ad.media_urls?.some((url) => url.trim())
                        ? ad.media_urls.filter((url) => url.trim())
                        : ad.media_url
                          ? [ad.media_url]
                          : ad.youtube_embed_id
                            ? [`https://img.youtube.com/vi/${ad.youtube_embed_id}/hqdefault.jpg`]
                            : []}
                      alt={ad.title}
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      fallback={<div className="flex h-full items-center justify-center text-gray-300"><Megaphone size={38} /></div>}
                    />
                  </Link>
                  <div className="p-5">
                    <span className="inline-flex rounded-full bg-[#C9A84C]/10 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-[#8F7222]">Sponsored</span>
                    {ad.business && <Link href={`/catalogue/${ad.business.id}`} className="mt-3 block text-xs font-bold text-[#B8962E]">{ad.business.name}</Link>}
                    <h2 className="mt-1 text-lg font-bold text-gray-900">{ad.title}</h2>
                    {ad.caption && <p className="mt-2 line-clamp-3 text-sm text-gray-500">{ad.caption}</p>}
                    <Link href={`/advertisements/${ad.id}`} className="mt-4 inline-flex items-center gap-1 text-sm font-bold text-gray-800">View advertisement <ArrowRight size={14} /></Link>
                  </div>
                </article>
              ))}
            </div>
            {(hasPreviousPage || hasNextPage) && (
              <nav aria-label="Advertisement pages" className="mt-8 flex flex-wrap items-center justify-center gap-4">
                <button type="button" onClick={() => goToPage(page - 1)} disabled={!hasPreviousPage || loading} className="inline-flex items-center gap-1.5 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 transition hover:border-[#C9A84C]/50 disabled:cursor-not-allowed disabled:opacity-40">
                  <ChevronLeft size={16} /> Previous
                </button>
                <span className="text-sm text-gray-500">
                  {pagination ? `Showing ${firstItem}–${lastItem} of ${pagination.total}` : `Page ${page}`}
                </span>
                <button type="button" onClick={() => goToPage(page + 1)} disabled={!hasNextPage || loading} className="inline-flex items-center gap-1.5 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 transition hover:border-[#C9A84C]/50 disabled:cursor-not-allowed disabled:opacity-40">
                  Next <ChevronRight size={16} />
                </button>
              </nav>
            )}
          </>
        )}
      </main>
      <Footer />
    </div>
  );
}
