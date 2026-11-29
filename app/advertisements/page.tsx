'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Megaphone } from 'lucide-react';
import { LandingTopbar } from '@/components/LandingTopbar';
import { Footer } from '@/components/shared/Footer';
import { advertisingService } from '@/services/advertising.service';
import type { Advertisement } from '@/types/advertising.types';

export default function AdvertisementsPage() {
  const [ads, setAds] = useState<Advertisement[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    void advertisingService.browse({ per_page: 50 }).then((res) => {
      setAds(res.data?.advertisements ?? res.data?.ads ?? []);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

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
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{[1,2,3,4,5,6].map((n) => <div key={n} className="aspect-[4/5] animate-pulse rounded-2xl bg-gray-200" />)}</div>
        ) : ads.length === 0 ? (
          <div className="rounded-2xl border border-gray-200 bg-white py-20 text-center"><Megaphone className="mx-auto mb-3 text-gray-300" size={36} /><p className="font-bold text-gray-700">No advertisements published yet</p></div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {ads.map((ad) => (
              <article key={ad.id} className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
                <Link href={`/advertisements/${ad.id}`} className="block aspect-[4/3] bg-gray-100">
                  {ad.media_urls?.[0] ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={ad.media_urls[0]} alt={ad.title} className="h-full w-full object-cover" />
                  ) : ad.youtube_embed_id ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={`https://img.youtube.com/vi/${ad.youtube_embed_id}/hqdefault.jpg`} alt={ad.title} className="h-full w-full object-cover" />
                  ) : <div className="flex h-full items-center justify-center text-gray-300"><Megaphone size={38} /></div>}
                </Link>
                <div className="p-5">
                  {ad.business && <Link href={`/catalogue/${ad.business.id}`} className="text-xs font-bold text-[#B8962E]">{ad.business.name}</Link>}
                  <h2 className="mt-1 text-lg font-bold text-gray-900">{ad.title}</h2>
                  {ad.caption && <p className="mt-2 line-clamp-3 text-sm text-gray-500">{ad.caption}</p>}
                  <Link href={`/advertisements/${ad.id}`} className="mt-4 inline-flex items-center gap-1 text-sm font-bold text-gray-800">View advertisement <ArrowRight size={14} /></Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}
