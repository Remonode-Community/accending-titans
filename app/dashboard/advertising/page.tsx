'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { AlertCircle, ArrowRight, Megaphone, Plus, Send, Store, Trash2, Upload } from 'lucide-react';
import { Modal } from '@/components/shared/Modal';
import { Button } from '@/components/shared/Button';
import { Badge } from '@/components/shared/Badge';
import { EmptyState } from '@/components/shared/EmptyState';
import { useAlert } from '@/hooks/useAlert';
import { advertisingService } from '@/services/advertising.service';
import type { Advertisement, AdvertisementMediaType, AdvertisementStatus } from '@/types/advertising.types';

const statusVariant: Record<AdvertisementStatus, 'default' | 'success' | 'danger' | 'warning' | 'info'> = {
  draft: 'default',
  pending_review: 'warning',
  approved: 'info',
  rejected: 'danger',
  published: 'success',
  hidden: 'default',
  expired: 'default',
};

const statusLabel: Record<AdvertisementStatus, string> = {
  draft: 'Draft',
  pending_review: 'Pending Review',
  approved: 'Approved',
  rejected: 'Rejected',
  published: 'Published',
  hidden: 'Hidden',
  expired: 'Expired',
};

const inputClass = 'w-full rounded-xl border border-gray-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#C9A84C] focus:ring-2 focus:ring-[#C9A84C]/10';

export default function AdvertisingPage() {
  const { showAlert } = useAlert();
  const [ads, setAds] = useState<Advertisement[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [open, setOpen] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [caption, setCaption] = useState('');
  const [mediaType, setMediaType] = useState<AdvertisementMediaType>('image');
  const [mediaUrls, setMediaUrls] = useState<string[]>([]);
  const [youtubeUrl, setYoutubeUrl] = useState('');
  const [ctaLabel, setCtaLabel] = useState('Learn more');
  const [destinationUrl, setDestinationUrl] = useState('');

  const load = async () => {
    setLoading(true);
    const res = await advertisingService.getMy();
    if (res.success) setAds(res.data?.ads ?? []);
    setLoading(false);
  };

  useEffect(() => {
    let cancelled = false;
    void advertisingService.getMy().then((res) => {
      if (cancelled) return;
      if (res.success) setAds(res.data?.ads ?? []);
      setLoading(false);
    });
    return () => { cancelled = true; };
  }, []);

  const reset = () => {
    setFormError(null);
    setTitle('');
    setCaption('');
    setMediaType('image');
    setMediaUrls([]);
    setYoutubeUrl('');
    setCtaLabel('Learn more');
    setDestinationUrl('');
  };

  const upload = async (file: File) => {
    const res = await advertisingService.uploadImage(file);
    if (res.success) {
      const url = res.data?.image_url;
      if (url) setMediaUrls((current) => current.length < 10 ? [...current, url] : current);
    } else {
      showAlert(res.message || 'Image upload failed', 'error');
    }
  };

  const createDraft = async () => {
    if (!title.trim()) {
      setFormError('Add a title before saving your advertisement.');
      return;
    }
    setFormError(null);
    setSaving(true);
    const res = await advertisingService.create({
      title: title.trim(),
      caption,
      media_type: mediaType,
      media_urls: mediaUrls,
      media_url: mediaUrls[0] ?? null,
      youtube_url: mediaType === 'video' ? youtubeUrl : null,
      cta_label: ctaLabel,
      destination_url: destinationUrl || null,
      placement: 'homepage',
    });
    setSaving(false);
    if (res.success) {
      showAlert('Advertisement saved as draft', 'success');
      setOpen(false);
      reset();
      await load();
    } else {
      setFormError(res.message || 'Could not save advertisement. Please try again.');
    }
  };

  const openCreateModal = () => {
    setFormError(null);
    setOpen(true);
  };

  const closeCreateModal = () => {
    setOpen(false);
    setFormError(null);
  };

  const submit = async (ad: Advertisement) => {
    const res = await advertisingService.submit(ad.id);
    if (res.success) {
      showAlert('Submitted for administrator review', 'success');
      await load();
    } else showAlert(res.message || 'Could not submit advertisement', 'error');
  };

  const remove = async (ad: Advertisement) => {
    if (!window.confirm('Delete this advertisement?')) return;
    const res = await advertisingService.delete(ad.id);
    if (res.success) await load();
    else showAlert(res.message || 'Could not delete advertisement', 'error');
  };

  const previewUrl = mediaUrls[0] ?? null;

  return (
    <div className="space-y-6 px-4 py-6 sm:px-6 lg:px-8">
      <section className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Advertising</h1>
          <p className="mt-1 text-sm text-gray-500">Promote your business with approved visual content.</p>
        </div>
        <Button onClick={openCreateModal}><Plus size={16} /> Create advertisement</Button>
      </section>

      {loading ? (
        <div className="h-48 animate-pulse rounded-2xl border border-gray-200 bg-white" />
      ) : ads.length === 0 ? (
        <EmptyState icon={Megaphone} title="No advertisements yet" description="Create a polished promotion for your business." action={{ label: 'Create advertisement', onClick: openCreateModal, icon: Plus }} />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {ads.map((ad) => (
            <article key={ad.id} className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
              <div className="relative h-48 bg-gray-100">
                {ad.media_urls?.[0] ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={ad.media_urls[0]} alt="" className="h-full w-full object-cover" />
                ) : ad.youtube_embed_id ? (
                  <iframe title={ad.title} src={`https://www.youtube.com/embed/${ad.youtube_embed_id}`} className="h-full w-full" allowFullScreen />
                ) : (
                  <div className="flex h-full items-center justify-center text-gray-300"><Megaphone size={32} /></div>
                )}
                {ad.is_featured && <span className="absolute left-3 top-3 rounded-full bg-[#C9A84C] px-2.5 py-1 text-[10px] font-bold text-white">Featured</span>}
              </div>
              <div className="p-4">
                <div className="flex items-start justify-between gap-3">
                  <h2 className="font-bold text-gray-900">{ad.title}</h2>
                  <Badge size="sm" variant={statusVariant[ad.status]}>{statusLabel[ad.status]}</Badge>
                </div>
                {ad.caption && <p className="mt-2 line-clamp-2 text-sm text-gray-500">{ad.caption}</p>}
                {ad.moderation_reason && <p className="mt-3 rounded-lg bg-red-50 p-2 text-xs text-red-700">Moderation: {ad.moderation_reason}</p>}
                <div className="mt-4 flex gap-2">
                  {ad.status === 'draft' || ad.status === 'rejected' ? (
                    <Button size="sm" onClick={() => void submit(ad)}><Send size={13} /> Submit</Button>
                  ) : null}
                  {ad.status === 'draft' || ad.status === 'rejected' ? (
                    <Button size="sm" variant="outline" onClick={() => void remove(ad)}><Trash2 size={13} /> Delete</Button>
                  ) : null}
                  {ad.business && <Link href={`/catalogue/${ad.business.id}`} className="ml-auto self-center text-xs font-semibold text-[#B8962E]">View business</Link>}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      <Modal isOpen={open} onClose={closeCreateModal} title="Create advertisement" subtitle="Draft it, preview it, then submit for review" size="xl"
        footer={<><Button variant="outline" onClick={closeCreateModal}>Cancel</Button><Button isLoading={saving} onClick={() => void createDraft()}><Plus size={15} /> Save draft</Button></>}
      >
        {formError && (
          <div
            role="alert"
            aria-live="assertive"
            className={`mb-5 rounded-xl border p-4 ${
              formError.toLowerCase().includes('business profile')
                ? 'border-amber-200 bg-amber-50'
                : 'border-red-200 bg-red-50'
            }`}
          >
            <div className="flex items-start gap-3">
              <AlertCircle
                size={19}
                className={`mt-0.5 shrink-0 ${
                  formError.toLowerCase().includes('business profile') ? 'text-amber-700' : 'text-red-600'
                }`}
              />
              <div className="min-w-0 flex-1">
                <p className={`text-sm font-semibold ${
                  formError.toLowerCase().includes('business profile') ? 'text-amber-900' : 'text-red-800'
                }`}>
                  {formError.toLowerCase().includes('business profile')
                    ? 'Set up your business profile first'
                    : 'We couldn’t save this advertisement'}
                </p>
                <p className={`mt-1 text-sm ${
                  formError.toLowerCase().includes('business profile') ? 'text-amber-800' : 'text-red-700'
                }`}>
                  {formError.toLowerCase().includes('business profile')
                    ? 'Advertisements need to be connected to your business so visitors can discover who is promoting them.'
                    : formError}
                </p>
                {formError.toLowerCase().includes('business profile') && (
                  <Link
                    href="/dashboard/catalogue"
                    onClick={closeCreateModal}
                    className="mt-3 inline-flex items-center gap-2 rounded-lg bg-amber-800 px-3.5 py-2 text-sm font-semibold text-white transition hover:bg-amber-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-700 focus-visible:ring-offset-2"
                  >
                    <Store size={15} />
                    Create business profile
                    <ArrowRight size={14} />
                  </Link>
                )}
              </div>
            </div>
          </div>
        )}
        <div className="grid gap-5 lg:grid-cols-[1fr_320px]">
          <div className="space-y-4">
            <label className="block text-sm font-semibold text-gray-700">Title<input value={title} onChange={(e) => setTitle(e.target.value)} className={`mt-1.5 ${inputClass}`} placeholder="Promotion title" /></label>
            <label className="block text-sm font-semibold text-gray-700">Caption<textarea value={caption} onChange={(e) => setCaption(e.target.value)} className={`mt-1.5 min-h-24 ${inputClass}`} placeholder="Tell visitors what makes this offer special" /></label>
            <div className="grid grid-cols-2 gap-3">
              <label className="text-sm font-semibold text-gray-700">Media type<select value={mediaType} onChange={(e) => setMediaType(e.target.value as AdvertisementMediaType)} className={`mt-1.5 ${inputClass}`}><option value="image">Image gallery</option><option value="video">YouTube video</option></select></label>
              <label className="text-sm font-semibold text-gray-700">Button label<input value={ctaLabel} onChange={(e) => setCtaLabel(e.target.value)} className={`mt-1.5 ${inputClass}`} /></label>
            </div>
            {mediaType === 'image' ? (
              <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-[#C9A84C]/50 bg-[#FDFAF3] px-4 py-5 text-sm font-semibold text-[#B8962E]">
                <Upload size={16} /> Add images
                <input type="file" accept="image/jpeg,image/png,image/webp" multiple className="hidden" onChange={(e) => { const files = Array.from(e.target.files ?? []).slice(0, 10 - mediaUrls.length); void Promise.all(files.map(upload)); }} />
              </label>
            ) : (
              <label className="block text-sm font-semibold text-gray-700">YouTube link<input value={youtubeUrl} onChange={(e) => setYoutubeUrl(e.target.value)} className={`mt-1.5 ${inputClass}`} placeholder="https://youtube.com/watch?v=..." /></label>
            )}
            <label className="block text-sm font-semibold text-gray-700">Destination URL<input value={destinationUrl} onChange={(e) => setDestinationUrl(e.target.value)} className={`mt-1.5 ${inputClass}`} placeholder="https://..." /></label>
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
    </div>
  );
}
