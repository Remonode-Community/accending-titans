export interface FreelanceParticipant {
  id: number;
  name: string;
  profile_photo_url: string | null;
}

export interface FreelanceMessage {
  id: number;
  body: string;
  created_at: string | null;
  read_at: string | null;
  sender: FreelanceParticipant | null;
}

export interface FreelanceOffer {
  id: number;
  revision: number;
  amount_minor: number;
  currency: string;
  scope: string;
  delivery_days: number;
  status: 'pending' | 'accepted' | 'rejected' | 'withdrawn' | 'superseded';
  proposed_by_user_id: number;
  recipient_user_id: number;
  expires_at: string | null;
  delivery_due_at?: string | null;
  order_status?: string | null;
}

export interface FreelanceConversation {
  id: number;
  ask: { id: number; title: string } | null;
  participant: FreelanceParticipant | null;
  latest_message: FreelanceMessage | null;
  last_message_at: string | null;
}

export interface FreelanceOrder {
  id: number;
  status: string;
  amount_minor: number;
  commission_minor: number;
  freelancer_net_minor: number;
  currency: string;
  buyer: { id: number; name: string } | null;
  freelancer: { id: number; name: string } | null;
  scope: string | null;
  due_at: string | null;
  paid_at: string | null;
  completed_at: string | null;
}
