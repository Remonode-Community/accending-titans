'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { AlertCircle, CheckCircle, EyeOff, Megaphone, Play, Plus, RotateCcw, Star, Upload, X, XCircle } from 'lucide-react';
import { Modal } from '@/components/shared/Modal';
import { Button } from '@/components/shared/Button';
import { Badge } from '@/components/shared/Badge';
import { EmptyState } from '@/components/shared/EmptyState';
import { useAlert } from '@/hooks/useAlert';
import { advertisingService } from '@/services/advertising.service';
import { portfolioService } from '@/services/portfolio.service';
import type { Advertisement, AdvertisementStatus } from '@/types/advertising.types';
import type { Portfolio } from '@/types/portfolio.types';

const tabs: Array<'all' | AdvertisementStatus> = ['all', 'pending_review', 'approved', 'published', 'rejected', 'hidden'];
const inputClass = 'w-full rounded-xl border border-gray-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#C9A84C] focus:ring-2 focus:ring-[#C9A84C]/10';

function AdvertisementMediaPreview({ ad }: { ad: Advertisement }) {
  const [failed, setFailed] = useState(false);
  const mediaUrl = ad.media_urls?.find((url) => url.trim()) || ad.media_url;

  if (!failed && ad.youtube_embed_id) {
    return (
      <a
        href={`https://www.youtube.com/watch?v=${encodeURIComponent(ad.youtube_embed_id)}`}
        target="_blank"
        rel="noreferrer"
        aria-label={`Open video preview for ${ad.title} on YouTube`}
        className="relative block h-full w-full"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={`https://i.ytimg.com/vi/${encodeURIComponent(ad.youtube_embed_id)}/hqdefault.jpg`}
          alt={`Video preview: ${ad.title}`}
          className="h-full w-full object-cover"
          onError={() => setFailed(true)}
        />
        <span className="absolute inset-0 flex items-center justify-center bg-black/20 text-white">
          <Play size={40} fill="currentColor" />
        </span>
      </a>
    );
  }

  if (!failed && ad.media_type === 'video' && mediaUrl) {
    return (
      <video
        src={mediaUrl}
        controls
        preload="metadata"
        playsInline
        aria-label={`Video preview: ${ad.title}`}
        className="h-full w-full object-cover"
        onError={() => setFailed(true)}
      />
    );
  }

  if (!failed && mediaUrl) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={mediaUrl} alt={`Preview: ${ad.title}`} className="h-full w-full object-cover" onError={() => setFailed(true)} />;
  }

  return (
    <div className="flex h-full flex-col items-center justify-center gap-2 text-gray-400">
      <Megaphone size={30} />
      <span className="text-xs">{failed ? 'Preview unavailable' : 'No preview'}</span>
    </div>
  );
}

function getErrorMessage(error: unknown, fallback = 'Could not load advertisements. Please try again.'): string {
  if (typeof error === 'object' && error !== null && 'message' in error) {
    const message = error.message;
    if (typeof message === 'string' && message.trim()) return message;
  }
  return fallback;
}

export default function AdminAdvertisementsPage() {
  const { showAlert } = useAlert();
  const [ads, setAds] = useState<Advertisement[]>([]);
  const [tab, setTab] = useState<(typeof tabs)[number]>('pending_review');
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [rejectAd, setRejectAd] = useState<Advertisement | null>(null);
  const [hideAd, setHideAd] = useState<Advertisement | null>(null);
  const [reason, setReason] = useState('');
  const [acting, setActing] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);
  const [businesses, setBusinesses] = useState<Portfolio[]>([]);
  const [businessesLoaded, setBusinessesLoaded] = useState(false);
  const [businessLoadVersion, setBusinessLoadVersion] = useState(0);
  const [loadingBusinesses, setLoadingBusinesses] = useState(false);
  const [businessLoadError, setBusinessLoadError] = useState<string | null>(null);
  const [selectedBusinessId, setSelectedBusinessId] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [caption, setCaption] = useState('');
  const [mediaType, setMediaType] = useState<'image' | 'video'>('image');
  const [mediaUrls, setMediaUrls] = useState<string[]>([]);
  const [youtubeUrl, setYoutubeUrl] = useState('');
  const [ctaLabel, setCtaLabel] = useState('Learn more');
  const [destinationUrl, setDestinationUrl] = useState('');
  const [uploadingImages, setUploadingImages] = useState(false);
  const [featured, setFeatured] = useState(false);
  const [shouldPublish, setShouldPublish] = useState(true);

  useEffect(() => {
    if (!createOpen || businessesLoaded) return;

    let cancelled = false;
    const loadBusinesses = async () => {
      setLoadingBusinesses(true);
      setBusinessLoadError(null);
      try {
        const allBusinesses: Portfolio[] = [];
        let page = 1;
        let lastPage = 1;

        do {
          const res = await portfolioService.adminGetAll({ page, per_page: 100 });
          if (!res.success || !res.data) {
            throw new Error(res.message || 'Could not load businesses.');
          }
          allBusinesses.push(...(res.data.portfolios ?? []));
          lastPage = res.data.pagination?.last_page ?? page;
          page += 1;
        } while (page <= lastPage && !cancelled);

        if (!cancelled) {
          setBusinesses(allBusinesses);
          setBusinessesLoaded(true);
        }
      } catch (error) {
        if (!cancelled) {
          setBusinessLoadError(getErrorMessage(error, 'Could not load businesses. Please try again.'));
        }
      } finally {
        if (!cancelled) setLoadingBusinesses(false);
      }
    };

    void loadBusinesses();
    return () => { cancelled = true; };
  }, [businessLoadVersion, businessesLoaded, createOpen]);

  const load = async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const res = await advertisingService.adminList({ status: tab === 'all' ? undefined : tab, per_page: 100 });
      if (!res.success) throw new Error(res.message || 'Could not load advertisements.');
      setAds(res.data?.ads ?? res.data?.advertisements ?? []);
    } catch (error) {
      setAds([]);
      setLoadError(getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let cancelled = false;
    void advertisingService.adminList({
      status: tab === 'all' ? undefined : tab,
      per_page: 100,
    }).then((res) => {
      if (cancelled) return;
      if (res.success) {
        setAds(res.data?.ads ?? res.data?.advertisements ?? []);
        setLoadError(null);
      } else {
        setAds([]);
        setLoadError(res.message || 'Could not load advertisements.');
      }
    }).catch((error: unknown) => {
      if (cancelled) return;
      setAds([]);
      setLoadError(getErrorMessage(error));
    }).finally(() => {
      if (cancelled) return;
      setLoading(false);
    });
    return () => { cancelled = true; };
  }, [tab, showAlert]);

  const approve = async (ad: Advertisement) => {
    setActing(true);
    const res = await advertisingService.adminApprove(ad.id);
    setActing(false);
    if (res.success) { showAlert('Advertisement approved', 'success'); await load(); }
    else showAlert(res.message || 'Could not approve advertisement', 'error');
  };

  const publish = async (ad: Advertisement) => {
    setActing(true);
    const res = await advertisingService.adminPublish(ad.id);
    setActing(false);
    if (res.success) { showAlert('Advertisement published', 'success'); await load(); }
    else showAlert(res.message || 'Could not publish advertisement', 'error');
  };

  const feature = async (ad: Advertisement) => {
    const res = await advertisingService.adminFeature(ad.id, !ad.is_featured);
    if (res.success) await load();
    else showAlert(res.message || 'Could not update featured placement', 'error');
  };

  const moderate = async (kind: 'reject' | 'hide') => {
    if (reason.trim().length < 3) return showAlert('Provide a clear moderation reason.', 'warning');
    setActing(true);
    const res = kind === 'reject'
      ? await advertisingService.adminReject(rejectAd!.id, reason.trim())
      : await advertisingService.adminHide(hideAd!.id, reason.trim());
    setActing(false);
    if (res.success) {
      showAlert(kind === 'reject' ? 'Advertisement rejected' : 'Advertisement hidden', 'success');
      setRejectAd(null); setHideAd(null); setReason('');
      await load();
    } else showAlert(res.message || 'Moderation action failed', 'error');
  };

  const restore = async (ad: Advertisement) => {
    const res = await advertisingService.adminRestore(ad.id);
    if (res.success) { showAlert('Advertisement restored', 'success'); await load(); }
    else showAlert(res.message || 'Could not restore advertisement', 'error');
  };

  const resetCreateForm = () => {
    setFormError(null);
    setSelectedBusinessId('');
    setTitle('');
    setCaption('');
    setMediaType('image');
    setMediaUrls([]);
    setYoutubeUrl('');
    setCtaLabel('Learn more');
    setDestinationUrl('');
    setFeatured(false);
    setShouldPublish(true);
  };

  const uploadImages = async (files: File[]) => {
    if (!files.length) return;
    setUploadingImages(true);
    try {
      const results = await Promise.all(files.map((file) => advertisingService.uploadImage(file)));
      const uploadedUrls: string[] = [];
      results.forEach((res) => {
        if (res.success && res.data?.image_url) uploadedUrls.push(res.data.image_url);
        else showAlert(res.message || 'Image upload failed', 'error');
      });
      setMediaUrls((current) => [...current, ...uploadedUrls].slice(0, 10));
    } catch (error) {
      showAlert(getErrorMessage(error, 'Image upload failed. Please try again.'), 'error');
    } finally {
      setUploadingImages(false);
    }
  };

  const createForBusiness = async () => {
    const portfolioId = Number(selectedBusinessId);
    if (!Number.isInteger(portfolioId) || portfolioId < 1) {
      setFormError('Select a business for this advertisement.');
      return;
    }
    if (!title.trim()) {
      setFormError('Add a title before creating the advertisement.');
      return;
    }
    setFormError(null);
    setActing(true);
    try {
      const res = await advertisingService.adminCreate({
        portfolio_id: portfolioId,
        title: title.trim(),
        caption,
        media_type: mediaType,
        media_urls: mediaType === 'image' ? mediaUrls : [],
        media_url: mediaType === 'image' ? mediaUrls[0] ?? null : null,
        youtube_url: mediaType === 'video' ? youtubeUrl : null,
        cta_label: ctaLabel,
        destination_url: destinationUrl || null,
        placement: 'homepage',
        is_featured: featured,
        publish: shouldPublish,
      });
      if (res.success) {
        showAlert('Advertisement created successfully', 'success');
        setCreateOpen(false);
        resetCreateForm();
        await load();
      } else {
        setFormError(res.message || 'Could not create advertisement. Please try again.');
      }
    } catch (error) {
      setFormError(getErrorMessage(error, 'Could not create advertisement. Please try again.'));
    } finally {
      setActing(false);
    }
  };

  const previewUrl = mediaUrls[0] ?? null;

  return (
    <div className="space-y-6 px-4 py-6 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Advertisements</h1>
          <p className="mt-1 text-sm text-gray-500">Review, approve, publish and moderate business promotions.</p>
        </div>
        <Button onClick={() => setCreateOpen(true)}><Plus size={16} /> Create for business</Button>
      </div>

      <div className="flex gap-2 overflow-x-auto border-b border-gray-200">
        {tabs.map((value) => (
          <button key={value} onClick={() => setTab(value)} className={`whitespace-nowrap border-b-2 px-4 py-3 text-sm font-semibold capitalize ${tab === value ? 'border-[#C9A84C] text-[#C9A84C]' : 'border-transparent text-gray-500'}`}>
            {value === 'all' ? 'All' : value.replace('_', ' ')}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="h-64 animate-pulse rounded-2xl border border-gray-200 bg-white" />
      ) : loadError ? (
        <div role="alert" className="rounded-2xl border border-red-200 bg-red-50 p-5 sm:p-6">
          <div className="flex items-start gap-3">
            <AlertCircle size={20} className="mt-0.5 shrink-0 text-red-600" />
            <div className="flex-1">
              <h2 className="font-bold text-red-900">Advertisements could not be loaded</h2>
              <p className="mt-1 text-sm text-red-800">{loadError}</p>
              <Button size="sm" variant="outline" className="mt-4 border-red-300 bg-white text-red-800 hover:bg-red-100" onClick={() => void load()}>
                Try again
              </Button>
            </div>
          </div>
        </div>
      ) : ads.length === 0 ? (
        <EmptyState icon={Megaphone} title="No advertisements found" description="No advertisements match this moderation filter." />
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {ads.map((ad) => (
            <article key={ad.id} className="grid overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm sm:grid-cols-[180px_1fr]">
              <div className="h-44 bg-gray-100 sm:h-full">
                <AdvertisementMediaPreview ad={ad} />
              </div>
              <div className="p-4">
                <div className="flex items-start justify-between gap-3">
                  <div><h2 className="font-bold text-gray-900">{ad.title}</h2>{ad.business && <Link href={`/catalogue/${ad.business.id}`} className="mt-1 block text-xs font-semibold text-[#B8962E]">{ad.business.name}</Link>}</div>
                  <Badge size="sm" variant={ad.status === 'published' ? 'success' : ad.status === 'rejected' ? 'danger' : 'warning'}>{ad.status.replace('_', ' ')}</Badge>
                </div>
                {ad.caption && <p className="mt-2 line-clamp-2 text-sm text-gray-500">{ad.caption}</p>}
                {ad.moderation_reason && <p className="mt-2 rounded-lg bg-red-50 px-2.5 py-2 text-xs text-red-700">{ad.moderation_reason}</p>}
                {ad.owner && (
                  <div className="mt-3 border-t border-gray-100 pt-3">
                    <p className="text-[11px] font-semibold uppercase tracking-wide text-gray-400">Publisher</p>
                    <p className="mt-0.5 text-sm font-medium text-gray-800">{ad.owner.name}</p>
                    <p className="text-xs text-gray-500">{ad.owner.email}</p>
                  </div>
                )}
                <div className="mt-4 flex flex-wrap gap-2">
                  {['draft', 'pending_review', 'rejected', 'hidden'].includes(ad.status) && <Button size="sm" isLoading={acting} onClick={() => void approve(ad)}><CheckCircle size={13} /> Approve</Button>}
                  {ad.status === 'approved' && <Button size="sm" isLoading={acting} onClick={() => void publish(ad)}><CheckCircle size={13} /> Publish</Button>}
                  {['approved', 'published'].includes(ad.status) && <Button size="sm" variant={ad.is_featured ? 'secondary' : 'outline'} onClick={() => void feature(ad)}><Star size={13} /> {ad.is_featured ? 'Unfeature' : 'Feature'}</Button>}
                  {['approved', 'published'].includes(ad.status) && <Button size="sm" variant="outline" onClick={() => { setHideAd(ad); setReason(''); }}><EyeOff size={13} /> Hide</Button>}
                  {['pending_review', 'approved', 'published'].includes(ad.status) && <Button size="sm" variant="danger" onClick={() => { setRejectAd(ad); setReason(''); }}><XCircle size={13} /> Reject</Button>}
                  {ad.status === 'hidden' && <Button size="sm" variant="outline" onClick={() => void restore(ad)}><RotateCcw size={13} /> Restore</Button>}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      <Modal
        isOpen={createOpen}
        onClose={() => { setCreateOpen(false); setFormError(null); }}
        title="Create advertisement"
        subtitle="Create and optionally publish on behalf of a business"
        size="xl"
        footer={
          <>
            <Button variant="outline" onClick={() => { setCreateOpen(false); setFormError(null); }}>Cancel</Button>
            <Button isLoading={acting} disabled={uploadingImages || loadingBusinesses} onClick={() => void createForBusiness()}><Plus size={15} /> Create advertisement</Button>
          </>
        }
      >
        {formError && <p role="alert" className="mb-5 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">{formError}</p>}
        <div className="grid gap-5 lg:grid-cols-[1fr_320px]">
          <div className="space-y-4">
            <label className="block text-sm font-semibold text-gray-700">
              Business
              <select value={selectedBusinessId} onChange={(e) => setSelectedBusinessId(e.target.value)} disabled={loadingBusinesses || Boolean(businessLoadError)} className={`mt-1.5 ${inputClass}`}>
                <option value="">{loadingBusinesses ? 'Loading businesses...' : 'Select a business'}</option>
                {businesses.map((business) => <option key={business.id} value={business.id}>{business.business_name}{business.owner?.email ? ` — ${business.owner.email}` : ''}</option>)}
              </select>
              {businessLoadError && <span className="mt-1 block text-xs text-red-600">{businessLoadError} <button type="button" className="font-semibold underline" onClick={() => setBusinessLoadVersion((version) => version + 1)}>Retry</button></span>}
              {!loadingBusinesses && !businessLoadError && businessesLoaded && businesses.length === 0 && <span className="mt-1 block text-xs text-gray-500">No businesses are available.</span>}
            </label>
            <label className="block text-sm font-semibold text-gray-700">Title<input value={title} onChange={(e) => setTitle(e.target.value)} className={`mt-1.5 ${inputClass}`} placeholder="Promotion title" /></label>
            <label className="block text-sm font-semibold text-gray-700">Caption<textarea value={caption} onChange={(e) => setCaption(e.target.value)} className={`mt-1.5 min-h-24 ${inputClass}`} placeholder="Tell visitors what makes this offer special" /></label>
            <div className="grid grid-cols-2 gap-3">
              <label className="text-sm font-semibold text-gray-700">Media type<select value={mediaType} onChange={(e) => setMediaType(e.target.value as 'image' | 'video')} className={`mt-1.5 ${inputClass}`}><option value="image">Image gallery</option><option value="video">YouTube video</option></select></label>
              <label className="text-sm font-semibold text-gray-700">Button label<input value={ctaLabel} onChange={(e) => setCtaLabel(e.target.value)} className={`mt-1.5 ${inputClass}`} /></label>
            </div>
            {mediaType === 'image' ? (
              <>
                <label className={`flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-[#C9A84C]/50 bg-[#FDFAF3] px-4 py-5 text-sm font-semibold text-[#B8962E] ${uploadingImages || mediaUrls.length >= 10 ? 'cursor-not-allowed opacity-60' : ''}`}>
                  <Upload size={16} /> {uploadingImages ? 'Uploading images...' : `Add images (${mediaUrls.length}/10)`}
                  <input type="file" accept="image/jpeg,image/png,image/webp" multiple disabled={uploadingImages || mediaUrls.length >= 10} className="hidden" onChange={(e) => { const files = Array.from(e.target.files ?? []).slice(0, 10 - mediaUrls.length); void uploadImages(files); e.target.value = ''; }} />
                </label>
                {mediaUrls.length > 0 && <div className="grid grid-cols-5 gap-2">{mediaUrls.map((url, index) => <div key={`${url}-${index}`} className="relative aspect-square overflow-hidden rounded-lg border border-gray-200">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={url} alt={`Advertisement image ${index + 1}`} className="h-full w-full object-cover" />
                  <button type="button" onClick={() => setMediaUrls((current) => current.filter((_, currentIndex) => currentIndex !== index))} aria-label={`Remove image ${index + 1}`} className="absolute right-1 top-1 rounded-full bg-white/90 p-1 text-gray-700 shadow"><X size={13} /></button>
                </div>)}</div>}
              </>
            ) : (
              <label className="block text-sm font-semibold text-gray-700">YouTube link<input value={youtubeUrl} onChange={(e) => setYoutubeUrl(e.target.value)} className={`mt-1.5 ${inputClass}`} placeholder="https://youtube.com/watch?v=..." /></label>
            )}
            <label className="block text-sm font-semibold text-gray-700">Destination URL<input value={destinationUrl} onChange={(e) => setDestinationUrl(e.target.value)} className={`mt-1.5 ${inputClass}`} placeholder="https://..." /></label>
            <div className="flex flex-wrap gap-5">
              <label className="flex items-center gap-2 text-sm text-gray-700"><input type="checkbox" checked={shouldPublish} onChange={(e) => setShouldPublish(e.target.checked)} /> Publish immediately</label>
              <label className="flex items-center gap-2 text-sm text-gray-700"><input type="checkbox" checked={featured} onChange={(e) => setFeatured(e.target.checked)} /> Mark as featured</label>
            </div>
          </div>
          <aside>
            <p className="mb-2 text-xs font-bold uppercase tracking-wide text-gray-400">Preview</p>
            <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
              <div className="aspect-[4/3] bg-gray-100">
                {mediaType === 'video' && youtubeUrl ? (
                  <iframe title="Advertisement preview" src={`https://www.youtube.com/embed/${youtubeUrl.match(/(?:v=|embed\/|youtu\.be\/|shorts\/)([\w-]{6,})/)?.[1] ?? ''}`} className="h-full w-full" />
                ) : previewUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={previewUrl} alt="" className="h-full w-full object-cover" />
                ) : (
                  <div className="flex h-full items-center justify-center text-gray-300"><Megaphone size={40} /></div>
                )}
              </div>
              <div className="p-4"><h3 className="font-bold text-gray-900">{title || 'Your promotion title'}</h3><p className="mt-1 line-clamp-3 text-sm text-gray-500">{caption || 'A compelling caption appears here.'}</p>{ctaLabel && <button type="button" className="mt-4 rounded-lg bg-[#C9A84C] px-4 py-2 text-sm font-semibold text-gray-900">{ctaLabel}</button>}</div>
            </div>
          </aside>
        </div>
      </Modal>

      <Modal isOpen={Boolean(rejectAd)} onClose={() => setRejectAd(null)} title="Reject advertisement" subtitle="The reason is recorded for accountability" size="md"
        footer={<><Button variant="outline" onClick={() => setRejectAd(null)}>Cancel</Button><Button variant="danger" isLoading={acting} onClick={() => void moderate('reject')}>Reject advertisement</Button></>}
      >
        <textarea value={reason} onChange={(e) => setReason(e.target.value)} className="min-h-28 w-full rounded-xl border border-gray-200 p-3 text-sm outline-none focus:border-red-400" placeholder="Explain why this content cannot be published" />
      </Modal>

      <Modal isOpen={Boolean(hideAd)} onClose={() => setHideAd(null)} title="Hide advertisement" subtitle="Hidden content leaves all public surfaces immediately" size="md"
        footer={<><Button variant="outline" onClick={() => setHideAd(null)}>Cancel</Button><Button variant="danger" isLoading={acting} onClick={() => void moderate('hide')}>Hide advertisement</Button></>}
      >
        <textarea value={reason} onChange={(e) => setReason(e.target.value)} className="min-h-28 w-full rounded-xl border border-gray-200 p-3 text-sm outline-none focus:border-red-400" placeholder="Record why this advertisement is being hidden" />
      </Modal>
    </div>
  );
}
