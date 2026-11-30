import { apiClient } from './api-client';
import type { ApiResponse } from '@/types/api.types';
import type {
  Advertisement,
  AdvertisementPagination,
  AdvertisementRequest,
} from '@/types/advertising.types';

interface AdvertisementListData {
  ads: Advertisement[];
  advertisements?: Advertisement[];
  pagination?: AdvertisementPagination;
}

class AdvertisingService {
  async browse(params?: { featured?: boolean; placement?: string; page?: number; per_page?: number }): Promise<ApiResponse<AdvertisementListData>> {
    const search = new URLSearchParams();
    if (params?.featured) search.set('featured', 'true');
    if (params?.placement) search.set('placement', params.placement);
    if (params?.page) search.set('page', String(params.page));
    if (params?.per_page) search.set('per_page', String(params.per_page));
    const qs = search.toString();
    return apiClient.get<AdvertisementListData>(`/advertisements${qs ? `?${qs}` : ''}`);
  }

  async carousel(limit = 10): Promise<ApiResponse<AdvertisementListData>> {
    return apiClient.get<AdvertisementListData>(`/advertisements?featured=true&per_page=${limit}`);
  }

  async get(id: number): Promise<ApiResponse<{ ad: Advertisement }>> {
    return apiClient.get<{ ad: Advertisement }>(`/advertisements/${id}`);
  }

  async getForBusiness(portfolioId: number): Promise<ApiResponse<{ ads: Advertisement[] }>> {
    return apiClient.get<{ ads: Advertisement[] }>(`/advertisements/portfolio/${portfolioId}`);
  }

  async getMy(): Promise<ApiResponse<{ ads: Advertisement[] }>> {
    return apiClient.get<{ ads: Advertisement[] }>('/ads/my');
  }

  async create(data: AdvertisementRequest): Promise<ApiResponse<{ ad: Advertisement }>> {
    return apiClient.post<{ ad: Advertisement }>('/ads', data);
  }

  async update(id: number, data: AdvertisementRequest): Promise<ApiResponse<{ ad: Advertisement }>> {
    return apiClient.put<{ ad: Advertisement }>(`/ads/${id}`, data);
  }

  async submit(id: number): Promise<ApiResponse<{ ad: Advertisement }>> {
    return apiClient.post<{ ad: Advertisement }>(`/ads/${id}/submit`);
  }

  async delete(id: number): Promise<ApiResponse<null>> {
    return apiClient.delete<null>(`/ads/${id}`);
  }

  async adminList(params?: { status?: string; business?: string; from?: string; to?: string; page?: number; per_page?: number }): Promise<ApiResponse<AdvertisementListData>> {
    const search = new URLSearchParams();
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== '') search.set(key, String(value));
      });
    }
    const qs = search.toString();
    return apiClient.get<AdvertisementListData>(`/admin/advertisements${qs ? `?${qs}` : ''}`);
  }

  async adminCreate(data: AdvertisementRequest): Promise<ApiResponse<{ ad: Advertisement }>> {
    return apiClient.post<{ ad: Advertisement }>('/admin/advertisements', data);
  }

  async adminUpdate(id: number, data: AdvertisementRequest): Promise<ApiResponse<{ ad: Advertisement }>> {
    return apiClient.put<{ ad: Advertisement }>(`/admin/advertisements/${id}`, data);
  }

  async adminApprove(id: number): Promise<ApiResponse<{ ad: Advertisement }>> {
    return apiClient.post<{ ad: Advertisement }>(`/admin/advertisements/${id}/approve`);
  }

  async adminReject(id: number, reason: string): Promise<ApiResponse<{ ad: Advertisement }>> {
    return apiClient.post<{ ad: Advertisement }>(`/admin/advertisements/${id}/reject`, { reason });
  }

  async adminHide(id: number, reason: string): Promise<ApiResponse<{ ad: Advertisement }>> {
    return apiClient.post<{ ad: Advertisement }>(`/admin/advertisements/${id}/hide`, { reason });
  }

  async adminRestore(id: number): Promise<ApiResponse<{ ad: Advertisement }>> {
    return apiClient.post<{ ad: Advertisement }>(`/admin/advertisements/${id}/restore`);
  }

  async adminPublish(id: number): Promise<ApiResponse<{ ad: Advertisement }>> {
    return apiClient.post<{ ad: Advertisement }>(`/admin/advertisements/${id}/publish`);
  }

  async adminFeature(id: number, featured: boolean): Promise<ApiResponse<{ ad: Advertisement }>> {
    return apiClient.post<{ ad: Advertisement }>(`/admin/advertisements/${id}/feature`, { featured });
  }

  async uploadImage(file: File): Promise<ApiResponse<{ image_url: string }>> {
    const form = new FormData();
    form.append('image', file);
    form.append('folder', 'ads');
    return apiClient.post<{ image_url: string }>('/uploads/images', form, { timeout: 60000 });
  }
}

export const advertisingService = new AdvertisingService();
