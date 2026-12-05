import { useCallback, useEffect, useMemo, useState } from 'react';
import { Loader2, Plus, Search } from 'lucide-react';
import { NewOrderDialog } from '@/components/admin/NewOrderDialog';
import { OrderDetailDialog } from '@/components/admin/OrderDetailDialog';
import { CopyButton, formatDay, StageBadge } from '@/components/admin/orderUi';
import { fetchAdminOrders, type AdminOrder } from '@/lib/admin-orders';
import { formatDate } from '@/lib/format';
import { getOrderTypeLabel, getPaymentStatusLabel, isFinishedStatus } from '@/lib/types';

type Filter = 'all' | 'active' | 'finished' | 'unpaid';

const FILTERS: { id: Filter; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'active', label: 'In progress' },
  { id: 'unpaid', label: 'Awaiting payment' },
  { id: 'finished', label: 'Finished' },
];

export function OrdersPanel() {
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<Filter>('active');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);

  const load = useCallback(async () => {
    try {
      setOrders(await fetchAdminOrders());
      setError('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load orders.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const counts = useMemo(
    () => ({
      total: orders.length,
      active: orders.filter((o) => !isFinishedStatus(o.status)).length,
      unpaid: orders.filter((o) => o.payment_status === 'awaiting_payment').length,
    }),
    [orders]
  );

  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return orders.filter((order) => {
      if (filter === 'active' && isFinishedStatus(order.status)) return false;
      if (filter === 'finished' && !isFinishedStatus(order.status)) return false;
      if (filter === 'unpaid' && order.payment_status !== 'awaiting_payment') return false;
      if (!needle) return true;
      return [order.tracking_code, order.recipient_name, order.recipient_phone, order.recipient_email, order.title, order.items_summary]
        .join(' ')
        .toLowerCase()
        .includes(needle);
    });
  }, [orders, query, filter]);

  const selected = orders.find((order) => order.id === selectedId) ?? null;

  return (
    <div>
      <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-4xl font-semibold text-ink-900 sm:text-5xl">Orders</h2>
          <p className="mt-3 max-w-xl text-ink-600">
            Every order from the website and every order you create by hand. Open one to move it to the next stage.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setCreating(true)}
          className="inline-flex items-center gap-2 self-start rounded-full bg-ink-900 px-6 py-3 text-sm font-semibold text-white transition hover:bg-gold-500 hover:text-ink-900"
        >
          <Plus className="h-4 w-4" />
          New order
        </button>
      </div>

      <dl className="mt-8 grid gap-4 sm:grid-cols-3">
        {[
          { label: 'All orders', value: counts.total },
          { label: 'In progress', value: counts.active },
          { label: 'Awaiting payment', value: counts.unpaid },
        ].map((stat) => (
          <div key={stat.label} className="rounded-2xl border border-ink-100 bg-white px-6 py-5">
            <dt className="text-sm text-ink-500">{stat.label}</dt>
            <dd className="mt-1 font-display text-4xl font-semibold text-ink-900">{stat.value}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-8 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative w-full lg:max-w-md">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search by code, name, phone or order"
            className="field pl-11"
            aria-label="Search orders"
          />
        </div>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter orders">
          {FILTERS.map((item) => (
            <button
              key={item.id}
              type="button"
              aria-pressed={filter === item.id}
              onClick={() => setFilter(item.id)}
              className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
                filter === item.id ? 'bg-ink-900 text-white' : 'border border-ink-200 bg-white text-ink-700 hover:border-gold-400'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-6">
        {loading && (
          <p className="flex items-center gap-2 text-ink-500">
            <Loader2 className="h-4 w-4 animate-spin" /> Loading orders...
          </p>
        )}
        {error && (
          <p role="alert" className="rounded-2xl bg-crimson-50 px-5 py-4 text-sm text-crimson-700">
            {error}
          </p>
        )}
        {!loading && !error && visible.length === 0 && (
          <p className="rounded-2xl border border-dashed border-ink-200 bg-white px-6 py-10 text-center text-ink-500">
            {orders.length === 0 ? 'No orders yet. Create the first one with the New order button.' : 'No orders match this search.'}
          </p>
        )}
        {!loading && visible.length > 0 && (
          <div className="overflow-x-auto rounded-2xl border border-ink-100 bg-white">
            <table className="w-full min-w-[56rem] text-left text-sm">
              <thead className="border-b border-ink-100 bg-ink-50 text-xs text-ink-500">
                <tr>
                  <th className="px-5 py-3 font-medium">Tracking code</th>
                  <th className="px-5 py-3 font-medium">Customer</th>
                  <th className="px-5 py-3 font-medium">Order</th>
                  <th className="px-5 py-3 font-medium">Stage</th>
                  <th className="px-5 py-3 font-medium">Expected</th>
                  <th className="px-5 py-3 font-medium">Payment</th>
                  <th className="px-5 py-3 font-medium">Updated</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ink-100">
                {visible.map((order) => (
                  <tr key={order.id} className="cursor-pointer transition hover:bg-gold-50/60" onClick={() => setSelectedId(order.id)}>
                    <td className="px-5 py-4">
                      <button
                        type="button"
                        onClick={() => setSelectedId(order.id)}
                        className="font-mono text-xs font-semibold text-ink-900 underline-offset-4 hover:underline"
                      >
                        {order.tracking_code}
                      </button>
                      <div className="mt-2" onClick={(event) => event.stopPropagation()}>
                        <CopyButton text={order.tracking_code} label="Copy" />
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <p className="font-medium text-ink-900">{order.recipient_name}</p>
                      <p className="text-ink-500">{order.recipient_phone}</p>
                    </td>
                    <td className="max-w-[16rem] px-5 py-4">
                      <p className="line-clamp-2 text-ink-900">{order.title || order.items_summary || '-'}</p>
                      <p className="text-xs text-ink-400">
                        {getOrderTypeLabel(order.service_type)}
                        {order.source === 'manual' ? ' · by staff' : ''}
                      </p>
                    </td>
                    <td className="px-5 py-4">
                      <StageBadge serviceType={order.service_type} status={order.status} />
                    </td>
                    <td className="whitespace-nowrap px-5 py-4 text-ink-600">{order.expected_date ? formatDay(order.expected_date) : '-'}</td>
                    <td className="whitespace-nowrap px-5 py-4 text-ink-600">{getPaymentStatusLabel(order.payment_status)}</td>
                    <td className="whitespace-nowrap px-5 py-4 text-ink-500">{formatDate(order.updated_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {creating && <NewOrderDialog onClose={() => setCreating(false)} onCreated={() => void load()} />}
      {selected && <OrderDetailDialog key={selected.id} order={selected} onClose={() => setSelectedId(null)} onChanged={() => void load()} />}
    </div>
  );
}
