export type AdvertisementStatus =
  | 'draft'
  | 'pending_review'
  | 'approved'
  | 'rejected'
  | 'published'
  | 'hidden'
  | 'expired';

export type AdvertisementMediaType = 'image' | 'video';

export interface AdvertisementBusiness {
  id: number;
  name: string;
  category: string | null;
  profile_image_url: string | null;
  cover_image_url: string | null;
}

export interface AdvertisementModerationHistory {
  id: number;
  action: string;
  from_status: AdvertisementStatus | null;
  to_status: AdvertisementStatus | null;
  reason: string | null;
  administrator_id: number | null;
  created_at: string | null;
}

export interface Advertisement {
  id: number;
  title: string;
  description: string | null;
  caption: string | null;
  media_type: AdvertisementMediaType;
  media_url: string | null;
  media_urls: string[];
  youtube_url: string | null;
  youtube_embed_id: string | null;
  target_url: string | null;
  cta_label: string | null;
  placement: 'homepage' | 'catalogue_page' | 'sidebar';
  is_featured: boolean;
  status: AdvertisementStatus;
  submitted_at: string | null;
  approved_at: string | null;
  published_at: string | null;
  moderation_reason: string | null;
  moderated_at: string | null;
  moderation_history?: AdvertisementModerationHistory[];
  business: AdvertisementBusiness | null;
  owner?: {
    id: number;
    name: string;
    email: string;
  } | null;
  moderator?: {
    id: number;
    name: string;
  } | null;
  created_at: string | null;
}

export interface AdvertisementPagination {
  current_page: number;
  per_page: number;
  total: number;
  last_page: number;
}

export interface AdvertisementRequest {
  title: string;
  caption?: string | null;
  description?: string | null;
  media_type?: AdvertisementMediaType;
  media_url?: string | null;
  media_urls?: string[];
  youtube_url?: string | null;
  target_url?: string | null;
  destination_url?: string | null;
  cta_label?: string | null;
  placement?: 'homepage' | 'catalogue_page' | 'sidebar';
  end_date?: string;
  is_featured?: boolean;
  portfolio_id?: number;
  publish?: boolean;
}
