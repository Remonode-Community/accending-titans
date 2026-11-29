'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, ExternalLink, Megaphone } from 'lucide-react';
import { useParams } from 'next/navigation';
import { LandingTopbar } from '@/components/LandingTopbar';
import { Footer } from '@/components/shared/Footer';
import { YouTubeEmbed } from '@/components/shared/YouTubeEmbed';
import { advertisingService } from '@/services/advertising.service';
import type { Advertisement } from '@/types/advertising.types';

export default function AdvertisementDetailPage() {
  const params = useParams<{ id: string }>();
  const [ad, setAd] = useState<Advertisement | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedMedia, setSelectedMedia] = useState(0);
  const isVideoAd = ad?.media_type === 'video' || Boolean(ad?.youtube_embed_id);

  useEffect(() => {
    const id = Number(params.id);
    if (!Number.isInteger(id) || id < 1) return;
    void advertisingService.get(id).then((res) => {
      setAd(res.data?.ad ?? null);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, [params.id]);

  return (
    <div className="min-h-screen bg-[#f8f8f8]">
      <LandingTopbar />
      <main className="mx-auto max-w-5xl px-4 pb-20 pt-24 sm:px-6 lg:px-8">
        <Link href="/advertisements" className="mb-5 inline-flex items-center gap-1.5 text-sm font-semibold text-gray-500"><ArrowLeft size={15} /> All advertisements</Link>
        {loading ? <div className="h-[520px] animate-pulse rounded-2xl bg-gray-200" /> : !ad ? (
          <div className="rounded-2xl border border-gray-200 bg-white py-20 text-center"><Megaphone className="mx-auto mb-3 text-gray-300" size={36} /><p className="font-bold text-gray-700">Advertisement not found</p></div>
        ) : (
          <article className="grid overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm lg:grid-cols-[minmax(0,1.25fr)_380px]">
            <div className={`bg-gray-100 ${isVideoAd ? 'aspect-video' : 'aspect-[4/5]'} lg:aspect-auto ${isVideoAd ? '' : 'lg:min-h-[560px]'}`}>
              {ad.youtube_embed_id ? (
                <YouTubeEmbed videoId={ad.youtube_embed_id} title={ad.title} className="h-full w-full" loading="eager" />
              ) : ad.media_type === 'video' && (ad.media_url || ad.media_urls?.[selectedMedia]) ? (
                <video
                  src={ad.media_url || ad.media_urls[selectedMedia]}
                  controls
                  preload="metadata"
                  playsInline
                  aria-label={`Video: ${ad.title}`}
                  className="h-full w-full bg-black object-contain"
                />
              ) : ad.media_urls?.[selectedMedia] ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={ad.media_urls[selectedMedia]} alt={ad.title} className="h-full w-full object-cover" />
              ) : <div className="flex h-full items-center justify-center text-gray-300"><Megaphone size={44} /></div>}
            </div>
            <div className="flex flex-col p-6 sm:p-8">
              {ad.business && <Link href={`/catalogue/${ad.business.id}`} className="mb-3 text-sm font-bold text-[#B8962E]">{ad.business.name}</Link>}
              <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">{ad.title}</h1>
              {ad.caption && <p className="mt-4 whitespace-pre-wrap text-sm leading-relaxed text-gray-600">{ad.caption}</p>}
              {ad.youtube_embed_id && (
                <a
                  href={`https://www.youtube.com/watch?v=${encodeURIComponent(ad.youtube_embed_id)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-[#B8962E] hover:underline"
                >
                  If playback doesn&apos;t start, watch on YouTube <ExternalLink size={14} />
                </a>
              )}
              {ad.media_urls.length > 1 && (
                <div className="mt-5">
                  <p className="mb-2 text-xs font-semibold text-gray-400">{ad.media_urls.length} images</p>
                  <div className="flex gap-2 overflow-x-auto">
                    {ad.media_urls.map((url, index) => (
                      <button key={url} type="button" onClick={() => setSelectedMedia(index)} className={`h-16 w-16 shrink-0 overflow-hidden rounded-lg border-2 ${selectedMedia === index ? 'border-[#C9A84C]' : 'border-transparent'}`}>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={url} alt="" className="h-full w-full object-cover" />
                      </button>
                    ))}
                  </div>
                </div>
              )}
              <div className="mt-auto pt-8">
                {ad.target_url ? (
                  <a href={ad.target_url} target="_blank" rel="noopener noreferrer" className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#C9A84C] px-5 py-3 text-sm font-bold text-gray-900">{ad.cta_label || 'Learn more'} <ExternalLink size={16} /></a>
                ) : ad.business ? (
                  <Link href={`/catalogue/${ad.business.id}`} className="inline-flex w-full items-center justify-center rounded-xl border border-gray-200 px-5 py-3 text-sm font-bold text-gray-800">Visit business profile</Link>
                ) : null}
              </div>
            </div>
          </article>
        )}
      </main>
      <Footer />
    </div>
  );
}
