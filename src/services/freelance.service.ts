import { apiClient } from './api-client';
import type { ApiResponse } from '@/types/api.types';
import type {
  FreelanceConversation,
  FreelanceMessage,
  FreelanceOffer,
  FreelanceOrder,
} from '@/types/freelance.types';

class FreelanceService {
  async getConversations(): Promise<ApiResponse<{ conversations: FreelanceConversation[] }>> {
    return apiClient.get('/messages/conversations');
  }

  async openConversation(data: {
    recipient_user_id: number;
    ask_id?: number;
  }): Promise<ApiResponse<{ conversation: FreelanceConversation }>> {
    return apiClient.post('/messages/conversations', data);
  }

  async getConversation(id: number): Promise<
    ApiResponse<{
      conversation: FreelanceConversation;
      messages: FreelanceMessage[];
      offers: FreelanceOffer[];
    }>
  > {
    return apiClient.get(`/messages/conversations/${id}`);
  }

  async sendMessage(id: number, body: string): Promise<ApiResponse<{ message: FreelanceMessage }>> {
    return apiClient.post(`/messages/conversations/${id}/messages`, { body });
  }

  async createOffer(
    id: number,
    data: { amount_minor: number; scope: string; delivery_days: number },
  ): Promise<ApiResponse<{ offer: FreelanceOffer }>> {
    return apiClient.post(`/messages/conversations/${id}/offers`, data);
  }

  async acceptOffer(id: number): Promise<ApiResponse<{ order: FreelanceOrder }>> {
    return apiClient.post(`/messages/offers/${id}/accept`, {});
  }

  async getOrders(): Promise<ApiResponse<{ orders: FreelanceOrder[] }>> {
    return apiClient.get('/messages/orders');
  }

  async initializePayment(id: number): Promise<
    ApiResponse<{ authorization_url: string; reference: string }>
  > {
    return apiClient.post(`/messages/orders/${id}/payment/initialize`, {});
  }

  async verifyPayment(id: number): Promise<ApiResponse<{ order: FreelanceOrder }>> {
    return apiClient.post(`/messages/orders/${id}/payment/verify`, {});
  }

  async updateOrder(
    id: number,
    action: 'submit' | 'request_revision' | 'complete' | 'cancel' | 'dispute',
    message?: string,
  ): Promise<ApiResponse<{ order: FreelanceOrder }>> {
    return apiClient.post(`/messages/orders/${id}/action`, { action, message });
  }

  async getProfile(): Promise<ApiResponse<{ profile: { accepting_projects: boolean; about: string | null } }>> {
    return apiClient.get('/messages/freelance-profile');
  }

  async updateProfile(data: {
    accepting_projects: boolean;
    about?: string;
  }): Promise<ApiResponse<{ profile: { accepting_projects: boolean; about: string | null } }>> {
    return apiClient.put('/messages/freelance-profile', data);
  }

  async adminGetOrders(status?: string, page = 1): Promise<ApiResponse<{
    orders: Array<FreelanceOrder & {
      buyer: { id: number; name: string; email: string } | null;
      freelancer: { id: number; name: string; email: string } | null;
    }>;
    pagination: { current_page: number; last_page: number; per_page: number; total: number };
  }>> {
    const params = new URLSearchParams({ page: page.toString() });
    if (status) params.set('status', status);
    const query = `?${params.toString()}`;
    return apiClient.get(`/admin/freelance/orders${query}`);
  }

  async adminGetCommission(): Promise<ApiResponse<{ basis_points: number }>> {
    return apiClient.get('/admin/freelance/commission');
  }

  async adminUpdateCommission(basis_points: number): Promise<ApiResponse<{ basis_points: number }>> {
    return apiClient.put('/admin/freelance/commission', { basis_points });
  }

  async adminGetOrder(id: number): Promise<ApiResponse<{
    order: FreelanceOrder;
    messages: Array<{ id: number; body: string; sender: string | null; created_at: string }>;
    events: Array<{ id: number; event: string; description: string | null; actor: string | null; created_at: string }>;
    internal_notes: Array<{ id: number; note: string; admin: string | null; created_at: string }>;
  }>> {
    return apiClient.get(`/admin/freelance/orders/${id}`);
  }

  async adminAddNote(id: number, note: string): Promise<ApiResponse<null>> {
    return apiClient.post(`/admin/freelance/orders/${id}/notes`, { note });
  }

  async adminResolveOrder(
    id: number,
    decision: 'resume' | 'refund',
  ): Promise<ApiResponse<{ order: { id: number; status: string } }>> {
    return apiClient.post(`/admin/freelance/orders/${id}/resolve`, { decision });
  }
}

export const freelanceService = new FreelanceService();
