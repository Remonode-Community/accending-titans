'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { BriefcaseBusiness, Loader2, RefreshCw } from 'lucide-react';
import { ProtectedPageWrapper } from '@/components/ProtectedPageWrapper';
import { useAuth } from '@/hooks/useAuth';
import { freelanceService } from '@/services/freelance.service';
import type { FreelanceOrder } from '@/types/freelance.types';

const cardClass =
  'rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900';

const formatAmount = (order: FreelanceOrder, amount: number) =>
  `${order.currency} ${(amount / 100).toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

export default function FreelanceOrdersPage() {
  const { user } = useAuth();
  const [orders, setOrders] = useState<FreelanceOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyOrder, setBusyOrder] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const loadOrders = useCallback(async () => {
    const response = await freelanceService.getOrders();
    if (!response.success || !response.data) {
      throw new Error(response.message || 'Could not load orders.');
    }
    setOrders(response.data.orders);
  }, []);

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        const orderId = Number(new URLSearchParams(window.location.search).get('verify_order_id'));
        if (orderId > 0) {
          try {
            const verified = await freelanceService.verifyPayment(orderId);
            if (!verified.success) {
              throw new Error(`${verified.message || 'Payment is not confirmed yet.'} The delivery countdown has not started.`);
            }
            if (!verified.data?.order?.paid_at || !verified.data.order.due_at) {
              throw new Error('Paystack has not confirmed this payment yet. The delivery countdown has not started.');
            }
            if (active) setNotice('Payment confirmed. Your delivery countdown has started.');
            const returnUrl = new URL(window.location.href);
            returnUrl.searchParams.delete('verify_order_id');
            window.history.replaceState(
              {},
              '',
              `${returnUrl.pathname}${returnUrl.search}${returnUrl.hash}`,
            );
          } catch (verificationError) {
            if (active) {
              setError(
                verificationError instanceof Error
                  ? verificationError.message
                  : 'Payment verification is still pending. The delivery countdown has not started.',
              );
            }
          }
        }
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

  const refresh = async () => {
    setError(null);
    try {
      await loadOrders();
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : 'Could not refresh orders.');
    }
  };

  const initializePayment = async (order: FreelanceOrder) => {
    setBusyOrder(order.id);
    setError(null);
    try {
      const response = await freelanceService.initializePayment(order.id);
      if (!response.success || !response.data?.authorization_url) {
        throw new Error(response.message || 'Could not initialize payment.');
      }
      window.location.assign(response.data.authorization_url);
    } catch (paymentError) {
      setError(paymentError instanceof Error ? paymentError.message : 'Could not initialize payment.');
      setBusyOrder(null);
    }
  };

  const updateOrder = async (
    order: FreelanceOrder,
    action: 'submit' | 'request_revision' | 'complete' | 'cancel' | 'dispute',
  ) => {
    const confirmText: Record<typeof action, string> = {
      submit: 'Confirm that you have submitted the agreed work?',
      request_revision: 'Request a revision for this submission?',
      complete: 'Confirm that the work is complete? This releases the freelancer’s net earnings to their wallet.',
      cancel: 'Request cancellation? A paid order will need admin review before a refund is issued.',
      dispute: 'Escalate this order for admin review?',
    };
    if (!window.confirm(confirmText[action])) return;

    setBusyOrder(order.id);
    setError(null);
    setNotice(null);
    try {
      const response = await freelanceService.updateOrder(order.id, action);
      if (!response.success) throw new Error(response.message || 'Order could not be updated.');
      await loadOrders();
      setNotice(response.message || 'Order updated.');
    } catch (actionError) {
      setError(actionError instanceof Error ? actionError.message : 'Order could not be updated.');
    } finally {
      setBusyOrder(null);
    }
  };

  return (
    <ProtectedPageWrapper>
      <div className="mx-auto max-w-5xl space-y-6 pb-10">
        <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.16em] text-[#B8962E]">Freelance workspace</p>
            <h1 className="mt-1 text-3xl font-bold text-gray-950 dark:text-white">Project orders</h1>
            <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">Track payment, delivery, revisions, and completion.</p>
          </div>
          <div className="flex gap-2">
            <button type="button" onClick={() => void refresh()} className="inline-flex items-center gap-2 rounded-xl border border-gray-200 px-4 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:text-gray-200 dark:hover:bg-gray-800">
              <RefreshCw size={15} /> Refresh
            </button>
            <Link href="/dashboard/messages" className="inline-flex items-center gap-2 rounded-xl bg-[#C9A84C] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#B8962E]">
              <BriefcaseBusiness size={15} /> Messages
            </Link>
          </div>
        </header>

        {notice && <p role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/30 dark:text-emerald-200">{notice}</p>}
        {error && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300">{error}</p>}

        {loading ? (
          <div className="flex justify-center py-16"><Loader2 className="animate-spin text-[#C9A84C]" /></div>
        ) : orders.length === 0 ? (
          <div className={`${cardClass} py-16 text-center`}>
            <BriefcaseBusiness className="mx-auto mb-4 text-[#C9A84C]" size={34} />
            <h2 className="font-semibold text-gray-900 dark:text-gray-100">No orders yet</h2>
            <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">Accepted offers appear here as project orders.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => {
              const isBuyer = order.buyer?.id === user?.id;
              const isFreelancer = order.freelancer?.id === user?.id;
              return (
                <article key={order.id} className={cardClass}>
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="font-bold text-gray-900 dark:text-gray-100">Order #{order.id}</h2>
                        <span className="rounded-full bg-[#C9A84C]/10 px-2.5 py-1 text-xs font-semibold capitalize text-[#8A6F1F] dark:text-[#E2C56A]">{order.status.replace(/_/g, ' ')}</span>
                      </div>
                      <p className="mt-2 text-sm text-gray-600 dark:text-gray-300">{order.scope || 'Project scope'}</p>
                      <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">
                        {isBuyer ? `Freelancer: ${order.freelancer?.name ?? 'Member'}` : `Buyer: ${order.buyer?.name ?? 'Member'}`}
                        {order.due_at ? ` · Due ${new Date(order.due_at).toLocaleDateString()}` : ''}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-lg font-bold text-gray-900 dark:text-gray-100">{formatAmount(order, order.amount_minor)}</p>
                      <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">Platform fee {formatAmount(order, order.commission_minor)}</p>
                      {isFreelancer && <p className="mt-1 text-xs font-medium text-emerald-700 dark:text-emerald-300">Net earnings {formatAmount(order, order.freelancer_net_minor)}</p>}
                    </div>
                  </div>

                  <div className="mt-5 flex flex-wrap gap-2 border-t border-gray-100 pt-4 dark:border-gray-800">
                    {order.status === 'awaiting_payment' && isBuyer && (
                      <button type="button" disabled={busyOrder === order.id} onClick={() => void initializePayment(order)} className="rounded-lg bg-[#C9A84C] px-3.5 py-2 text-sm font-semibold text-white hover:bg-[#B8962E] disabled:opacity-50">
                        {busyOrder === order.id ? 'Opening checkout…' : 'Pay with Paystack'}
                      </button>
                    )}
                    {['in_progress', 'revision_requested'].includes(order.status) && isFreelancer && (
                      <button type="button" disabled={busyOrder === order.id} onClick={() => void updateOrder(order, 'submit')} className="rounded-lg bg-[#C9A84C] px-3.5 py-2 text-sm font-semibold text-white hover:bg-[#B8962E] disabled:opacity-50">Submit work</button>
                    )}
                    {order.status === 'submitted' && isBuyer && (
                      <>
                        <button type="button" disabled={busyOrder === order.id} onClick={() => void updateOrder(order, 'complete')} className="rounded-lg bg-emerald-600 px-3.5 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-50">Approve and complete</button>
                        <button type="button" disabled={busyOrder === order.id} onClick={() => void updateOrder(order, 'request_revision')} className="rounded-lg border border-gray-200 px-3.5 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-50 dark:border-gray-700 dark:text-gray-200 dark:hover:bg-gray-800">Request revision</button>
                      </>
                    )}
                    {['in_progress', 'submitted', 'revision_requested'].includes(order.status) && (
                      <>
                        <button type="button" disabled={busyOrder === order.id} onClick={() => void updateOrder(order, 'cancel')} className="rounded-lg border border-gray-200 px-3.5 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-50 dark:border-gray-700 dark:text-gray-200 dark:hover:bg-gray-800">Request cancellation</button>
                        <button type="button" disabled={busyOrder === order.id} onClick={() => void updateOrder(order, 'dispute')} className="rounded-lg border border-red-200 px-3.5 py-2 text-sm font-semibold text-red-700 hover:bg-red-50 disabled:opacity-50 dark:border-red-900 dark:text-red-300 dark:hover:bg-red-950/30">Contact admin</button>
                      </>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </ProtectedPageWrapper>
  );
}
