'use client';

import { FormEvent, useCallback, useEffect, useRef, useState } from 'react';
import { Loader2, MessageSquareText, RefreshCw, ShieldAlert } from 'lucide-react';
import { freelanceService } from '@/services/freelance.service';
import type { FreelanceOrder } from '@/types/freelance.types';

type AdminOrder = FreelanceOrder & {
  buyer: { id: number; name: string; email: string } | null;
  freelancer: { id: number; name: string; email: string } | null;
};

type OrderDetail = {
  order: FreelanceOrder;
  messages: Array<{ id: number; body: string; sender: string | null; created_at: string }>;
  events: Array<{ id: number; event: string; description: string | null; actor: string | null; created_at: string }>;
  internal_notes: Array<{ id: number; note: string; admin: string | null; created_at: string }>;
};

const card =
  'rounded-2xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900';

export default function AdminFreelancePage() {
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState('');
  const [pagination, setPagination] = useState({ current_page: 1, last_page: 1, per_page: 20, total: 0 });
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [detail, setDetail] = useState<OrderDetail | null>(null);
  const [note, setNote] = useState('');
  const [commissionPercent, setCommissionPercent] = useState('10');
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const selectedOrderRef = useRef<number | null>(null);

  const loadDetail = useCallback(async (id: number) => {
    const response = await freelanceService.adminGetOrder(id);
    if (!response.success || !response.data) {
      throw new Error(response.message || 'Could not load order details.');
    }
    setDetail(response.data);
  }, []);

  const loadOrders = useCallback(async () => {
    const response = await freelanceService.adminGetOrders(statusFilter || undefined, page);
    if (!response.success || !response.data) {
      throw new Error(response.message || 'Could not load freelance orders.');
    }
    const data = response.data;
    setOrders(data.orders);
    setPagination(data.pagination);
    const selected = data.orders.some((order) => order.id === selectedOrderRef.current)
      ? selectedOrderRef.current
      : data.orders[0]?.id ?? null;
    selectedOrderRef.current = selected;
    setSelectedId(selected);
    if (selected) await loadDetail(selected);
    else setDetail(null);
  }, [loadDetail, page, statusFilter]);

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        await loadOrders();
      } catch (loadError) {
        if (active) setError(loadError instanceof Error ? loadError.message : 'Could not load orders.');
      } finally {
        if (active) setLoading(false);
      }
    };
    void load();
    return () => { active = false; };
  }, [loadOrders]);

  useEffect(() => {
    let active = true;
    void freelanceService.adminGetCommission().then((response) => {
      if (!response.success || !response.data) {
        throw new Error(response.message || 'Could not load commission settings.');
      }
      if (active) setCommissionPercent((response.data.basis_points / 100).toString());
    }).catch((loadError: unknown) => {
      if (active) setError(loadError instanceof Error ? loadError.message : 'Could not load commission settings.');
    });
    return () => { active = false; };
  }, []);

  const refresh = async () => {
    setError(null);
    try {
      await loadOrders();
      if (selectedId) await loadDetail(selectedId);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : 'Could not refresh the order queue.');
    }
  };

  const saveNote = async (event: FormEvent) => {
    event.preventDefault();
    if (!selectedId || !note.trim()) return;
    setBusy(true);
    setError(null);
    try {
      const response = await freelanceService.adminAddNote(selectedId, note.trim());
      if (!response.success) throw new Error(response.message || 'Internal note could not be saved.');
      setNote('');
      await loadDetail(selectedId);
      setNotice('Internal note saved. It is not visible to the buyer or freelancer.');
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : 'Internal note could not be saved.');
    } finally {
      setBusy(false);
    }
  };

  const saveCommission = async (event: FormEvent) => {
    event.preventDefault();
    const percent = Number(commissionPercent);
    if (!Number.isFinite(percent) || percent < 0 || percent > 25) {
      setError('Commission must be between 0% and 25%.');
      return;
    }
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      const response = await freelanceService.adminUpdateCommission(Math.round(percent * 100));
      if (!response.success || !response.data) {
        throw new Error(response.message || 'Commission could not be updated.');
      }
      setCommissionPercent((response.data.basis_points / 100).toString());
      setNotice('Commission setting updated. New orders will use this rate; existing orders retain their recorded rate.');
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : 'Commission could not be updated.');
    } finally {
      setBusy(false);
    }
  };

  const resolve = async (decision: 'resume' | 'refund') => {
    if (!selectedId) return;
    const prompt = decision === 'refund'
      ? 'Request a full refund from Paystack? The order remains pending until Paystack confirms it. If the result is uncertain, reconcile it before retrying.'
      : 'Return this order to active work?';
    if (!window.confirm(prompt)) return;
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      const response = await freelanceService.adminResolveOrder(selectedId, decision);
      if (!response.success) throw new Error(response.message || 'The order could not be resolved.');
      await refresh();
      setNotice(response.message || 'Order decision recorded.');
    } catch (resolveError) {
      setError(resolveError instanceof Error ? resolveError.message : 'The order could not be resolved.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6 p-4 sm:p-6">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.16em] text-[#B8962E]">Operations</p>
          <h1 className="mt-1 text-3xl font-bold text-gray-950 dark:text-white">Freelance order monitoring</h1>
          <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">Private message access and case decisions are recorded in the activity audit trail.</p>
        </div>
        <button type="button" onClick={() => void refresh()} className="inline-flex items-center gap-2 self-start rounded-xl border border-gray-200 px-4 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:text-gray-200 dark:hover:bg-gray-800">
          <RefreshCw size={15} /> Refresh
        </button>
      </header>

      {notice && <p role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/30 dark:text-emerald-200">{notice}</p>}
      {error && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300">{error}</p>}

      <form onSubmit={saveCommission} className={`${card} flex flex-wrap items-center gap-3 p-4`}>
        <div className="mr-auto">
          <h2 className="text-sm font-bold text-gray-900 dark:text-gray-100">Platform commission</h2>
          <p className="text-xs text-gray-500 dark:text-gray-400">Applied to new orders only (0–25%).</p>
        </div>
        <div className="flex items-center gap-2">
          <input aria-label="Commission percentage" type="number" min="0" max="25" step="0.01" value={commissionPercent} onChange={(event) => setCommissionPercent(event.target.value)} className="w-24 rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-900 dark:border-gray-700 dark:bg-gray-950 dark:text-gray-100" />
          <span className="text-sm text-gray-600 dark:text-gray-300">%</span>
          <button disabled={busy} className="rounded-lg bg-gray-900 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50 dark:bg-white dark:text-gray-900">Save rate</button>
        </div>
      </form>

      <div className={`${card} grid min-h-[620px] overflow-hidden xl:grid-cols-[360px_minmax(0,1fr)]`}>
        <aside className="border-b border-gray-200 p-3 dark:border-gray-800 xl:border-b-0 xl:border-r">
          <div className="flex items-center justify-between gap-2 px-3 py-2">
            <h2 className="text-sm font-bold text-gray-800 dark:text-gray-100">Orders · {pagination.total}</h2>
            <select aria-label="Filter orders by status" value={statusFilter} onChange={(event) => { setStatusFilter(event.target.value); setPage(1); }} className="max-w-36 rounded-lg border border-gray-200 bg-white px-2 py-1.5 text-xs text-gray-700 dark:border-gray-700 dark:bg-gray-950 dark:text-gray-200">
              <option value="">All statuses</option>
              <option value="awaiting_payment">Awaiting payment</option>
              <option value="in_progress">In progress</option>
              <option value="submitted">Submitted</option>
              <option value="cancellation_requested">Cancellation requested</option>
              <option value="disputed">Disputed</option>
              <option value="refund_pending">Refund pending</option>
              <option value="refunded">Refunded</option>
              <option value="completed">Completed</option>
            </select>
          </div>
          {loading ? <div className="flex justify-center py-10"><Loader2 className="animate-spin text-[#C9A84C]" /></div> : orders.length === 0 ? (
            <p className="px-3 py-8 text-center text-sm text-gray-500 dark:text-gray-400">No freelance orders.</p>
          ) : (
            <div className="space-y-1">
              {orders.map((order) => (
                <button key={order.id} type="button" onClick={() => {
                  selectedOrderRef.current = order.id;
                  setSelectedId(order.id);
                  void loadDetail(order.id).catch((loadError: unknown) => setError(loadError instanceof Error ? loadError.message : 'Could not load order details.'));
                }} className={`w-full rounded-xl p-3 text-left transition ${selectedId === order.id ? 'bg-[#C9A84C]/10 dark:bg-[#C9A84C]/15' : 'hover:bg-gray-50 dark:hover:bg-gray-800'}`}>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-gray-900 dark:text-gray-100">Order #{order.id}</span>
                    <span className="text-xs capitalize text-gray-500 dark:text-gray-400">{order.status.replace(/_/g, ' ')}</span>
                  </div>
                  <p className="mt-1 truncate text-xs text-gray-500 dark:text-gray-400">{order.buyer?.name} → {order.freelancer?.name}</p>
                  <p className="mt-1 text-xs font-medium text-gray-700 dark:text-gray-300">{order.currency} {(order.amount_minor / 100).toLocaleString()}</p>
                </button>
              ))}
            </div>
          )}
          {!loading && pagination.last_page > 1 && (
            <div className="mt-3 flex items-center justify-between px-2 text-xs text-gray-500 dark:text-gray-400">
              <button type="button" disabled={page <= 1} onClick={() => setPage((current) => current - 1)} className="rounded-lg border border-gray-200 px-2 py-1.5 disabled:opacity-40 dark:border-gray-700">Previous</button>
              <span>{pagination.current_page} / {pagination.last_page}</span>
              <button type="button" disabled={page >= pagination.last_page} onClick={() => setPage((current) => current + 1)} className="rounded-lg border border-gray-200 px-2 py-1.5 disabled:opacity-40 dark:border-gray-700">Next</button>
            </div>
          )}
        </aside>

        <main className="min-w-0 space-y-5 p-4 sm:p-6">
          {!detail || detail.order.id !== selectedId ? (
            <div className="flex h-full flex-col items-center justify-center text-center text-gray-500 dark:text-gray-400">
              <ShieldAlert className="mb-3 text-[#C9A84C]" size={32} />
              <p>Select an order to review its status and conversation.</p>
            </div>
          ) : (
            <>
              <section className="flex flex-wrap items-start justify-between gap-3 border-b border-gray-100 pb-4 dark:border-gray-800">
                <div>
                  <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100">Order #{detail.order.id}</h2>
                  <p className="mt-1 text-sm capitalize text-gray-500 dark:text-gray-400">{detail.order.status.replace(/_/g, ' ')} · {detail.order.currency} {(detail.order.amount_minor / 100).toLocaleString()}</p>
                  <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">Commission {detail.order.currency} {(detail.order.commission_minor / 100).toLocaleString()} · Freelancer net {detail.order.currency} {(detail.order.freelancer_net_minor / 100).toLocaleString()}</p>
                </div>
                {['cancellation_requested', 'disputed'].includes(detail.order.status) && (
                  <div className="flex flex-wrap gap-2">
                    <button type="button" disabled={busy} onClick={() => void resolve('resume')} className="rounded-lg border border-gray-200 px-3 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-50 dark:border-gray-700 dark:text-gray-200 dark:hover:bg-gray-800">Resume work</button>
                    <button type="button" disabled={busy} onClick={() => void resolve('refund')} className="rounded-lg bg-red-600 px-3 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50">Request full refund</button>
                  </div>
                )}
              </section>

              <section>
                <h3 className="mb-2 flex items-center gap-2 text-sm font-bold text-gray-900 dark:text-gray-100"><MessageSquareText size={16} /> Private conversation</h3>
                <div className="max-h-72 space-y-3 overflow-y-auto rounded-xl bg-gray-50 p-4 dark:bg-gray-950">
                  {detail.messages.length === 0 ? <p className="text-sm text-gray-500 dark:text-gray-400">No messages.</p> : detail.messages.map((message) => (
                    <article key={message.id} className="rounded-lg border border-gray-200 bg-white p-3 dark:border-gray-800 dark:bg-gray-900">
                      <p className="text-xs font-semibold text-[#9A7620] dark:text-[#E2C56A]">{message.sender ?? 'Member'} · {new Date(message.created_at).toLocaleString()}</p>
                      <p className="mt-1 whitespace-pre-wrap text-sm text-gray-800 dark:text-gray-200">{message.body}</p>
                    </article>
                  ))}
                </div>
              </section>

              <section>
                <h3 className="mb-2 text-sm font-bold text-gray-900 dark:text-gray-100">Order history</h3>
                <div className="space-y-2">
                  {detail.events.map((event) => (
                    <p key={event.id} className="text-xs text-gray-600 dark:text-gray-400">
                      <span className="font-semibold capitalize text-gray-800 dark:text-gray-200">{event.event.replace(/_/g, ' ')}</span>
                      {event.description ? ` — ${event.description}` : ''}
                      {event.actor ? ` · ${event.actor}` : ''}
                    </p>
                  ))}
                </div>
              </section>

              <section className="border-t border-gray-100 pt-4 dark:border-gray-800">
                <h3 className="mb-2 text-sm font-bold text-gray-900 dark:text-gray-100">Admin-only notes</h3>
                <div className="mb-3 space-y-2">
                  {detail.internal_notes.map((entry) => (
                    <p key={entry.id} className="rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-950 dark:bg-amber-500/10 dark:text-amber-100">{entry.note}<span className="mt-1 block text-[11px] opacity-70">{entry.admin ?? 'Admin'} · {new Date(entry.created_at).toLocaleString()}</span></p>
                  ))}
                </div>
                <form onSubmit={saveNote} className="flex flex-col gap-2 sm:flex-row">
                  <input value={note} onChange={(event) => setNote(event.target.value)} minLength={3} maxLength={5000} required placeholder="Add a private case note" className="min-w-0 flex-1 rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-900 dark:border-gray-700 dark:bg-gray-950 dark:text-gray-100" />
                  <button disabled={busy || !note.trim()} className="rounded-lg bg-[#C9A84C] px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">Save note</button>
                </form>
              </section>
            </>
          )}
        </main>
      </div>
    </div>
  );
}
