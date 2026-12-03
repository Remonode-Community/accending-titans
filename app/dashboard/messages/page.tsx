'use client';

import { FormEvent, useCallback, useEffect, useMemo, useState } from 'react';
import { Loader2, MessageSquare, Send, BriefcaseBusiness } from 'lucide-react';
import Link from 'next/link';
import { ProtectedPageWrapper } from '@/components/ProtectedPageWrapper';
import { useAuth } from '@/hooks/useAuth';
import { freelanceService } from '@/services/freelance.service';
import { DeliveryCountdown } from '@/components/freelance/DeliveryCountdown';
import type {
  FreelanceConversation,
  FreelanceMessage,
  FreelanceOffer,
} from '@/types/freelance.types';

const cardClass =
  'rounded-2xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900';
const mutedClass = 'text-gray-500 dark:text-gray-400';

export default function MessagesPage() {
  const { user } = useAuth();
  const [conversations, setConversations] = useState<FreelanceConversation[]>([]);
  const [activeId, setActiveId] = useState<number | null>(null);
  const [messages, setMessages] = useState<FreelanceMessage[]>([]);
  const [offers, setOffers] = useState<FreelanceOffer[]>([]);
  const [body, setBody] = useState('');
  const [amount, setAmount] = useState('');
  const [scope, setScope] = useState('');
  const [deliveryDays, setDeliveryDays] = useState('7');
  const [profileEnabled, setProfileEnabled] = useState(false);
  const [profileAbout, setProfileAbout] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const activeConversation = useMemo(
    () => conversations.find((conversation) => conversation.id === activeId) ?? null,
    [activeId, conversations],
  );
  const activeDeliveryOffer = useMemo(
    () => offers.find((offer) =>
      offer.status === 'accepted'
      && Boolean(offer.delivery_due_at)
      && !['completed', 'cancelled', 'refunded'].includes(offer.order_status ?? '')
    ) ?? null,
    [offers],
  );

  const loadConversations = useCallback(async () => {
    const response = await freelanceService.getConversations();
    if (!response.success || !response.data) {
      throw new Error(response.message || 'Could not load messages.');
    }
    setConversations(response.data.conversations);
    if (!activeId && response.data.conversations.length > 0) {
      setActiveId(response.data.conversations[0].id);
    }
  }, [activeId]);

  const loadConversation = useCallback(async (id: number) => {
    const response = await freelanceService.getConversation(id);
    if (!response.success || !response.data) {
      throw new Error(response.message || 'Could not load this conversation.');
    }
    const conversation = response.data.conversation;
    setMessages(response.data.messages);
    setOffers(response.data.offers);
    setConversations((current) =>
      current.map((item) => item.id === id ? conversation : item),
    );
  }, []);

  useEffect(() => {
    let active = true;
    const requestedId = Number(new URLSearchParams(window.location.search).get('conversation')) || null;
    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        const [conversationResponse, profileResponse] = await Promise.all([
          freelanceService.getConversations(),
          freelanceService.getProfile(),
        ]);
        if (!conversationResponse.success || !conversationResponse.data) {
          throw new Error(conversationResponse.message || 'Could not load messages.');
        }
        if (!active) return;
        const rows = conversationResponse.data.conversations;
        setConversations(rows);
        const initial = requestedId && rows.some((row) => row.id === requestedId)
          ? requestedId
          : rows[0]?.id ?? null;
        setActiveId(initial);

        if (profileResponse.success && profileResponse.data) {
          setProfileEnabled(profileResponse.data.profile.accepting_projects);
          setProfileAbout(profileResponse.data.profile.about ?? '');
        }
        if (initial) {
          const detail = await freelanceService.getConversation(initial);
          if (!detail.success || !detail.data) {
            throw new Error(detail.message || 'Could not load this conversation.');
          }
          if (active) {
            setMessages(detail.data.messages);
            setOffers(detail.data.offers);
            setConversations((current) =>
              current.map((row) => row.id === initial ? detail.data!.conversation : row),
            );
          }
        }
      } catch (loadError) {
        if (active) setError(loadError instanceof Error ? loadError.message : 'Could not load messages.');
      } finally {
        if (active) setLoading(false);
      }
    };

    void load();
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!activeId) return;
    const refresh = () => {
      void loadConversation(activeId).catch((loadError: unknown) => {
        setError(loadError instanceof Error ? loadError.message : 'Could not refresh messages.');
      });
    };
    const timer = window.setInterval(refresh, 12000);
    return () => window.clearInterval(timer);
  }, [activeId, loadConversation]);

  const handleSend = async (event: FormEvent) => {
    event.preventDefault();
    if (!activeId || !body.trim() || sending) return;
    setSending(true);
    setError(null);
    try {
      const response = await freelanceService.sendMessage(activeId, body.trim());
      if (!response.success) throw new Error(response.message || 'Message could not be sent.');
      setBody('');
      await Promise.all([loadConversation(activeId), loadConversations()]);
    } catch (sendError) {
      setError(sendError instanceof Error ? sendError.message : 'Message could not be sent.');
    } finally {
      setSending(false);
    }
  };

  const handleOffer = async (event: FormEvent) => {
    event.preventDefault();
    if (!activeId || !amount || !scope.trim()) return;
    setSending(true);
    setError(null);
    try {
      const amountMinor = Math.round(Number(amount) * 100);
      const response = await freelanceService.createOffer(activeId, {
        amount_minor: amountMinor,
        scope: scope.trim(),
        delivery_days: Number(deliveryDays),
      });
      if (!response.success) throw new Error(response.message || 'Offer could not be sent.');
      setAmount('');
      setScope('');
      await loadConversation(activeId);
    } catch (offerError) {
      setError(offerError instanceof Error ? offerError.message : 'Offer could not be sent.');
    } finally {
      setSending(false);
    }
  };

  const handleAcceptOffer = async (offerId: number) => {
    if (!activeId) return;
    setSending(true);
    setError(null);
    try {
      const response = await freelanceService.acceptOffer(offerId);
      if (!response.success || !response.data?.order) {
        throw new Error(response.message || 'Offer could not be accepted.');
      }

      const order = response.data.order;
      if (order.status === 'awaiting_payment' && order.buyer?.id === user?.id) {
        const payment = await freelanceService.initializePayment(order.id);
        if (!payment.success || !payment.data?.authorization_url) {
          await loadConversation(activeId);
          setError(
            `${payment.message || 'Could not open Paystack checkout.'} The order is still awaiting payment. Retry from Project orders.`,
          );
          return;
        }
        window.location.assign(payment.data.authorization_url);
        return;
      }

      await loadConversation(activeId);
    } catch (offerError) {
      setError(offerError instanceof Error ? offerError.message : 'Offer could not be accepted.');
    } finally {
      setSending(false);
    }
  };

  const handleProfileToggle = async () => {
    setSavingProfile(true);
    setError(null);
    try {
      const response = await freelanceService.updateProfile({
        accepting_projects: !profileEnabled,
        about: profileAbout,
      });
      if (!response.success || !response.data) {
        throw new Error(response.message || 'Profile could not be updated.');
      }
      setProfileEnabled(response.data.profile.accepting_projects);
    } catch (profileError) {
      setError(profileError instanceof Error ? profileError.message : 'Profile could not be updated.');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleSaveProfile = async () => {
    setSavingProfile(true);
    setError(null);
    try {
      const response = await freelanceService.updateProfile({
        accepting_projects: profileEnabled,
        about: profileAbout,
      });
      if (!response.success) throw new Error(response.message || 'Profile could not be updated.');
    } catch (profileError) {
      setError(profileError instanceof Error ? profileError.message : 'Profile could not be updated.');
    } finally {
      setSavingProfile(false);
    }
  };

  return (
    <ProtectedPageWrapper>
      <div className="mx-auto max-w-7xl space-y-6 px-1 pb-8">
        <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.16em] text-[#B8962E]">Community</p>
            <h1 className="mt-1 text-3xl font-bold text-gray-950 dark:text-white">Messages</h1>
            <p className={`mt-2 text-sm ${mutedClass}`}>Private conversations, offers, and project details.</p>
          </div>
          <a
            href="/dashboard/opportunities"
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 px-4 py-2.5 text-sm font-semibold text-gray-700 transition hover:bg-gray-50 dark:border-gray-700 dark:text-gray-200 dark:hover:bg-gray-800"
          >
            <BriefcaseBusiness size={16} /> Browse opportunities
          </a>
          <Link
            href="/dashboard/messages/orders"
            className="inline-flex items-center justify-center rounded-xl bg-[#C9A84C] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#B8962E]"
          >
            Project orders
          </Link>
        </header>

        <section className={`${cardClass} grid min-h-[620px] overflow-hidden lg:grid-cols-[320px_minmax(0,1fr)]`}>
          <aside className="border-b border-gray-200 dark:border-gray-800 lg:border-b-0 lg:border-r">
            <div className="border-b border-gray-100 p-4 dark:border-gray-800">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h2 className="text-sm font-bold text-gray-900 dark:text-gray-100">Freelance profile</h2>
                  <p className={`mt-1 text-xs ${mutedClass}`}>Let members know you are available for work.</p>
                </div>
                <button
                  type="button"
                  onClick={handleProfileToggle}
                  disabled={savingProfile}
                  aria-pressed={profileEnabled}
                  className={`rounded-full px-3 py-1.5 text-xs font-semibold ${profileEnabled ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-300' : 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-300'}`}
                >
                  {savingProfile ? 'Saving…' : profileEnabled ? 'Available' : 'Unavailable'}
                </button>
              </div>
              <textarea
                value={profileAbout}
                onChange={(event) => setProfileAbout(event.target.value)}
                maxLength={2000}
                rows={2}
                placeholder="Briefly describe your services"
                className="mt-3 w-full resize-y rounded-xl border border-gray-200 bg-gray-50 px-3 py-2 text-sm text-gray-800 outline-none focus:border-[#C9A84C] dark:border-gray-700 dark:bg-gray-950 dark:text-gray-100"
              />
              <button type="button" onClick={() => void handleSaveProfile()} disabled={savingProfile} className="mt-2 rounded-lg border border-gray-200 px-3 py-1.5 text-xs font-semibold text-gray-700 hover:bg-gray-100 disabled:opacity-50 dark:border-gray-700 dark:text-gray-200 dark:hover:bg-gray-800">
                Save profile
              </button>
            </div>
            <section className="border-b border-gray-100 p-3 dark:border-gray-800">
              <div className="mb-2 px-1">
                <h3 className="text-xs font-bold uppercase tracking-wide text-gray-800 dark:text-gray-100">Delivery countdown</h3>
                <p className="mt-1 text-[11px] text-gray-500 dark:text-gray-400">Turns red in the final 24 hours.</p>
              </div>
              {activeDeliveryOffer?.delivery_due_at ? (
                <DeliveryCountdown dueAt={activeDeliveryOffer.delivery_due_at} />
              ) : (
                <p className="rounded-xl border border-gray-200 px-3 py-2 text-xs text-gray-500 dark:border-gray-700 dark:text-gray-400">
                  An accepted offer’s countdown will appear here.
                </p>
              )}
            </section>
            <div className="p-3">
              <p className="px-2 pb-2 text-xs font-semibold uppercase tracking-wide text-gray-400">Conversations</p>
              {loading ? (
                <div className="flex justify-center py-10"><Loader2 className="animate-spin text-[#C9A84C]" /></div>
              ) : conversations.length === 0 ? (
                <p className={`px-3 py-8 text-center text-sm ${mutedClass}`}>No conversations yet. Start from a claimed opportunity.</p>
              ) : (
                <div className="space-y-1">
                  {conversations.map((conversation) => (
                    <button
                      type="button"
                      key={conversation.id}
                      onClick={() => {
                        setActiveId(conversation.id);
                        setOffers([]);
                        void loadConversation(conversation.id).catch((loadError: unknown) =>
                          setError(loadError instanceof Error ? loadError.message : 'Could not load conversation.'),
                        );
                      }}
                      className={`w-full rounded-xl px-3 py-3 text-left transition ${activeId === conversation.id ? 'bg-[#C9A84C]/10 dark:bg-[#C9A84C]/15' : 'hover:bg-gray-50 dark:hover:bg-gray-800/70'}`}
                    >
                      <p className="truncate text-sm font-semibold text-gray-900 dark:text-gray-100">
                        {conversation.participant?.name ?? 'Community member'}
                      </p>
                      <p className={`mt-1 truncate text-xs ${mutedClass}`}>
                        {conversation.latest_message?.body ?? conversation.ask?.title ?? 'No messages yet'}
                      </p>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </aside>

          <div className="flex min-h-[560px] min-w-0 flex-col">
            {activeConversation ? (
              <>
                <div className="border-b border-gray-100 px-5 py-4 dark:border-gray-800">
                  <h2 className="font-bold text-gray-950 dark:text-white">
                    {activeConversation.participant?.name ?? 'Conversation'}
                  </h2>
                  {activeConversation.ask && <p className={`mt-1 text-xs ${mutedClass}`}>About: {activeConversation.ask.title}</p>}
                </div>
                <div className="flex-1 space-y-3 overflow-y-auto p-5">
                  {messages.length === 0 && (
                    <div className="flex h-full min-h-40 flex-col items-center justify-center text-center">
                      <MessageSquare className="mb-3 text-[#C9A84C]" size={28} />
                      <p className="text-sm font-semibold text-gray-800 dark:text-gray-200">Start the conversation</p>
                      <p className={`mt-1 text-xs ${mutedClass}`}>Keep project terms and decisions in this private thread.</p>
                    </div>
                  )}
                  {messages.map((message) => {
                    const own = message.sender?.id === user?.id;
                    return (
                      <div key={message.id} className={`flex ${own ? 'justify-end' : 'justify-start'}`}>
                        <article className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm ${own ? 'bg-[#C9A84C] text-white' : 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-100'}`}>
                          <p className="whitespace-pre-wrap break-words">{message.body}</p>
                          <time className={`mt-1.5 block text-[10px] ${own ? 'text-white/75' : 'text-gray-500 dark:text-gray-400'}`}>
                            {message.created_at ? new Date(message.created_at).toLocaleString() : ''}
                          </time>
                        </article>
                      </div>
                    );
                  })}
                  {offers.map((offer) => (
                    <article key={offer.id} className="mx-auto max-w-xl rounded-2xl border border-[#C9A84C]/40 bg-transparent p-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="font-semibold text-gray-900 dark:text-gray-100">Offer · revision {offer.revision}</p>
                        <span className="rounded-full bg-transparent px-2.5 py-1 text-xs font-medium capitalize text-gray-600 dark:text-gray-300">
                          {offer.status === 'accepted' && offer.order_status === 'awaiting_payment'
                            ? 'accepted · payment pending'
                            : offer.status}
                        </span>
                      </div>
                      <p className="mt-2 text-sm font-bold text-[#9A7620] dark:text-[#E2C56A]">
                        {offer.currency} {(offer.amount_minor / 100).toLocaleString()}
                      </p>
                      <p className="mt-2 whitespace-pre-wrap text-sm text-gray-700 dark:text-gray-300">{offer.scope}</p>
                      <p className={`mt-2 text-xs ${mutedClass}`}>Delivery: {offer.delivery_days} days</p>
                      {offer.status === 'pending' && offer.recipient_user_id === user?.id && (
                        <button
                          type="button"
                          disabled={sending}
                          onClick={() => void handleAcceptOffer(offer.id)}
                          className="mt-3 rounded-lg bg-[#C9A84C] px-3 py-2 text-xs font-bold text-white hover:bg-[#B8962E] disabled:opacity-50"
                        >
                          Accept offer
                        </button>
                      )}
                    </article>
                  ))}
                </div>
                <form onSubmit={handleSend} className="border-t border-gray-100 p-4 dark:border-gray-800">
                  <div className="flex items-end gap-2">
                    <textarea
                      value={body}
                      onChange={(event) => setBody(event.target.value.slice(0, 5000))}
                      rows={2}
                      maxLength={5000}
                      placeholder="Write a message…"
                      className="min-h-12 flex-1 resize-y rounded-xl border border-gray-200 bg-white px-3 py-2.5 text-sm text-gray-900 outline-none focus:border-[#C9A84C] dark:border-gray-700 dark:bg-gray-950 dark:text-gray-100"
                    />
                    <button type="submit" disabled={!body.trim() || sending} aria-label="Send message" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#C9A84C] text-white hover:bg-[#B8962E] disabled:cursor-not-allowed disabled:opacity-50">
                      {sending ? <Loader2 size={17} className="animate-spin" /> : <Send size={17} />}
                    </button>
                  </div>
                  <p className={`mt-2 text-[11px] ${mutedClass}`}>{body.length}/5000 · Messages refresh automatically.</p>
                </form>
                <form onSubmit={handleOffer} className="grid gap-2 border-t border-gray-100 p-4 sm:grid-cols-[1fr_1.5fr_100px_auto] dark:border-gray-800">
                  <input value={amount} onChange={(event) => setAmount(event.target.value)} type="number" min="1" step="0.01" required placeholder="Amount (NGN)" className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-900 dark:border-gray-700 dark:bg-gray-950 dark:text-gray-100" />
                  <input value={scope} onChange={(event) => setScope(event.target.value)} required minLength={10} placeholder="Scope and deliverables" className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-900 dark:border-gray-700 dark:bg-gray-950 dark:text-gray-100" />
                  <input value={deliveryDays} onChange={(event) => setDeliveryDays(event.target.value)} type="number" min="1" max="365" required aria-label="Delivery days" className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-900 dark:border-gray-700 dark:bg-gray-950 dark:text-gray-100" />
                  <button type="submit" disabled={sending || !scope.trim()} className="rounded-lg border border-[#C9A84C] px-3 py-2 text-sm font-semibold text-[#9A7620] hover:bg-[#C9A84C]/10 disabled:opacity-50 dark:text-[#E2C56A]">Send offer</button>
                </form>
              </>
            ) : (
              <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
                <MessageSquare className="mb-4 text-[#C9A84C]" size={36} />
                <h2 className="font-semibold text-gray-900 dark:text-gray-100">Your messages are private</h2>
                <p className={`mt-2 max-w-md text-sm ${mutedClass}`}>Respond to an opportunity to start a conversation, discuss the work, and agree on an offer.</p>
              </div>
            )}
          </div>
        </section>
        {error && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300">{error}</p>}
      </div>
    </ProtectedPageWrapper>
  );
}
