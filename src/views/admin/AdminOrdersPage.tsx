'use client';

import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArchiveRestore,
  Download,
  FileText,
  RotateCcw,
  Search,
  Trash2,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { formatINR } from '../../data/catalog';
import { api } from '../../services/api';
import { FullPageInvoice } from '../../components/FullPageInvoice';
import type { FullInvoiceData, OrderRecord, OrderStatus, PaymentStatus } from '../../types';

const STATUS_OPTIONS: OrderStatus[] = ['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];

interface AdminOrdersPageProps {
  presetStatus?: 'All' | OrderStatus;
  viewMode?: 'active' | 'bin';
}

export const AdminOrdersPage: React.FC<AdminOrdersPageProps> = ({
  presetStatus = 'All',
  viewMode = 'active',
}) => {
  const {
    orders,
    binnedOrders,
    updateOrderStatus,
    moveOrderToBin,
    restoreOrder,
    permanentlyDeleteOrder,
    setAdminRoute,
    showToast,
  } = useStore();
  const [search, setSearch] = useState('');
  const [paymentFilter, setPaymentFilter] = useState<'All' | PaymentStatus>('All');
  const [statusFilter, setStatusFilter] = useState<'All' | OrderStatus>(presetStatus);
  const [minAmount, setMinAmount] = useState<number>(0);
  const [invoiceOpen, setInvoiceOpen] = useState(false);
  const [invoiceLoading, setInvoiceLoading] = useState(false);
  const [invoiceDetail, setInvoiceDetail] = useState<FullInvoiceData | null>(null);
  const [confirmAction, setConfirmAction] = useState<{
    type: 'bin' | 'permanent-delete';
    order: OrderRecord;
  } | null>(null);
  const [actionBusy, setActionBusy] = useState(false);

  const isBinView = viewMode === 'bin';
  const sourceList = isBinView ? binnedOrders : orders;

  const handleOpenInvoice = async (orderId: string) => {
    setInvoiceOpen(true);
    setInvoiceLoading(true);
    setInvoiceDetail(null);
    try {
      const detail = await api.getOrderDetail(orderId);
      setInvoiceDetail(detail);
    } catch (err) {
      setInvoiceOpen(false);
      showToast(err instanceof Error ? err.message : 'Unable to load full invoice.');
    } finally {
      setInvoiceLoading(false);
    }
  };

  React.useEffect(() => {
    setStatusFilter(presetStatus);
  }, [presetStatus]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return sourceList.filter((order) => {
      if (paymentFilter !== 'All' && order.paymentStatus !== paymentFilter) return false;
      if (!isBinView && statusFilter !== 'All' && order.status !== statusFilter) return false;
      if (order.amount < minAmount) return false;
      if (q) {
        const hay = `${order.id} ${order.customerName} ${order.customerEmail} ${order.customerCity}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [sourceList, search, paymentFilter, statusFilter, minAmount, isBinView]);

  const resetFilters = () => {
    setSearch('');
    setPaymentFilter('All');
    setStatusFilter('All');
    setMinAmount(0);
  };

  const handleConfirmAction = async () => {
    if (!confirmAction) return;
    setActionBusy(true);
    try {
      if (confirmAction.type === 'bin') {
        await moveOrderToBin(confirmAction.order.id);
      } else {
        await permanentlyDeleteOrder(confirmAction.order.id);
      }
      setConfirmAction(null);
    } finally {
      setActionBusy(false);
    }
  };

  const handleExportCsv = () => {
    const header = [
      'Order ID',
      'Patient',
      'Email',
      'City',
      'Date',
      'Payment Method',
      'Payment Status',
      'Fulfillment Status',
      'Amount (INR)',
    ];
    const rows = filtered.map((o) => [
      o.id,
      `"${o.customerName}"`,
      o.customerEmail,
      `"${o.customerCity}"`,
      `"${o.date}"`,
      o.paymentMethod,
      o.paymentStatus,
      o.status,
      String(o.amount),
    ]);
    const csv = [header.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `tbd-wellness-${isBinView ? 'bin-' : ''}orders-${filtered.length}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast(`Exported ${filtered.length} orders to CSV`);
  };

  const kpis = [
    { label: 'Active Orders', value: String(orders.length) },
    {
      label: 'Awaiting Fulfillment',
      value: String(orders.filter((o) => o.status === 'Pending' || o.status === 'Processing').length),
    },
    {
      label: 'Orders in Bin',
      value: String(binnedOrders.length),
    },
    {
      label: 'Net Order Value',
      value: formatINR(
        orders.filter((o) => o.status !== 'Cancelled').reduce((acc, o) => acc + o.amount, 0)
      ),
    },
  ];

  return (
    <div className="space-y-6">
      {/* 4 Fulfillment KPI Cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {kpis.map((k) => (
          <div key={k.label} className="rounded-2xl border border-[#D8E2EA] bg-white p-5">
            <p className="text-xs font-semibold text-[#5A6C82]">{k.label}</p>
            <p className="mt-2 font-display text-2xl font-bold text-[#061B3A] tabular-nums">
              {k.value}
            </p>
          </div>
        ))}
      </div>

      {/* Active / Bin Switcher Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-xl border border-[#D8E2EA] bg-white p-1">
          <button
            type="button"
            onClick={() => setAdminRoute('orders')}
            className={`rounded-lg px-4 py-2 text-xs font-semibold transition cursor-pointer ${
              !isBinView
                ? 'bg-[#061B3A] text-white'
                : 'text-[#465970] hover:bg-[#F5F7FA] hover:text-[#061B3A]'
            }`}
          >
            Active Orders ({orders.length})
          </button>
          <button
            type="button"
            onClick={() => setAdminRoute('orders-bin')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold transition cursor-pointer ${
              isBinView
                ? 'bg-[#BA1A1A] text-white'
                : 'text-[#465970] hover:bg-[#FEF2F2] hover:text-[#BA1A1A]'
            }`}
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>Order Bin ({binnedOrders.length})</span>
          </button>
        </div>
        {isBinView && (
          <p className="text-xs text-[#5A6C82]">
            Orders in the Bin are excluded from active analytics. Restore anytime or permanently delete.
          </p>
        )}
      </div>

      {/* Multi-Filter Toolbar */}
      <div className="rounded-2xl border border-[#D8E2EA] bg-white p-5">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-1 flex-wrap items-center gap-2.5">
            <div className="relative min-w-[220px] flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search Order ID, patient, city..."
                className="w-full rounded-xl border border-[#D8E2EA] bg-[#F9F9FF] py-2 pl-9 pr-3 text-xs text-[#061B3A] focus:border-[#008FD3] focus:bg-white focus:outline-none"
              />
            </div>

            <select
              aria-label="Filter payment status"
              value={paymentFilter}
              onChange={(e) => setPaymentFilter(e.target.value as 'All' | PaymentStatus)}
              className="rounded-xl border border-[#D8E2EA] bg-white px-3 py-2 text-xs font-semibold text-[#061B3A]"
            >
              <option value="All">Payment: All</option>
              <option value="Paid">Paid</option>
              <option value="Pending">Pending</option>
              <option value="Failed">Failed</option>
              <option value="Refunded">Refunded</option>
            </select>

            {!isBinView && (
              <select
                aria-label="Filter fulfillment status"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as 'All' | OrderStatus)}
                className="rounded-xl border border-[#D8E2EA] bg-white px-3 py-2 text-xs font-semibold text-[#061B3A]"
              >
                <option value="All">Status: All</option>
                {STATUS_OPTIONS.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            )}

            <select
              aria-label="Filter minimum order amount"
              value={minAmount}
              onChange={(e) => setMinAmount(Number(e.target.value))}
              className="rounded-xl border border-[#D8E2EA] bg-white px-3 py-2 text-xs font-semibold text-[#061B3A]"
            >
              <option value={0}>Amount: Any</option>
              <option value={2000}>Above ₹2,000</option>
              <option value={4000}>Above ₹4,000</option>
            </select>

            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1 rounded-xl border border-[#D8E2EA] px-3 py-2 text-xs font-semibold text-[#465970] hover:border-[#075CA8] hover:text-[#061B3A] cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset</span>
            </button>
          </div>

          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#061B3A] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#082B58] cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Export Orders CSV</span>
          </button>
        </div>
      </div>

      {/* Orders Ledger Table */}
      <div className="overflow-hidden rounded-2xl border border-[#D8E2EA] bg-white">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#E6EEF5] bg-[#F9F9FF] text-[11px] font-semibold uppercase tracking-wider text-[#5A6C82]">
                <th className="px-5 py-3.5">Order ID</th>
                <th className="px-4 py-3.5">Patient</th>
                <th className="px-4 py-3.5">{isBinView ? 'Moved to Bin' : 'Date'}</th>
                <th className="px-4 py-3.5">Payment</th>
                <th className="px-4 py-3.5">Fulfillment</th>
                <th className="px-4 py-3.5 text-right">Amount</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EDF2F7] tabular-nums">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center text-xs text-[#5A6C82]">
                    {isBinView
                      ? 'Order Bin is empty. Orders you move to Bin will appear here before permanent deletion.'
                      : 'No orders match your current filters.'}
                  </td>
                </tr>
              ) : (
                filtered.map((order) => (
                  <tr key={order.id} className="hover:bg-[#F9FBFF]">
                    <td className="px-5 py-3.5">
                      <p className="font-mono font-semibold text-[#075CA8]">{order.id}</p>
                      {order.utmSource && (
                        <span
                          title={
                            order.utmCampaign
                              ? `Campaign: ${order.utmCampaign}`
                              : order.referrer || undefined
                          }
                          className={`mt-1 inline-flex rounded border px-1.5 py-0.5 text-[10px] font-semibold capitalize ${
                            order.utmSource.toLowerCase() === 'instagram'
                              ? 'border-pink-200 bg-pink-50 text-pink-700'
                              : order.utmSource.toLowerCase() === 'facebook'
                                ? 'border-blue-200 bg-blue-50 text-blue-700'
                                : order.utmSource.toLowerCase() === 'google'
                                  ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                                  : 'border-[#D8E2EA] bg-[#F5F7FA] text-[#5A6C82]'
                          }`}
                        >
                          {order.utmSource}
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="font-semibold text-[#061B3A]">{order.customerName}</p>
                      <p className="text-[11px] text-[#5A6C82]">
                        {order.customerEmail} · {order.customerCity}
                      </p>
                    </td>
                    <td className="px-4 py-3.5 text-[#465970]">
                      {isBinView ? (
                        <div>
                          <p className="font-medium text-[#061B3A]">
                            {order.deletedAt
                              ? new Date(order.deletedAt).toLocaleDateString('en-IN', {
                                  day: '2-digit',
                                  month: 'short',
                                  year: 'numeric',
                                })
                              : order.date}
                          </p>
                          {order.deletedBy && (
                            <p className="text-[10px] text-[#64748B]">by {order.deletedBy}</p>
                          )}
                        </div>
                      ) : (
                        order.date
                      )}
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="font-semibold text-[#061B3A]">{order.paymentMethod}</p>
                      <p className="text-[11px] text-[#5A6C82]">{order.paymentStatus}</p>
                    </td>
                    <td className="px-4 py-3.5">
                      {isBinView ? (
                        <span className="inline-flex rounded-lg border border-[#D8E2EA] bg-[#F5F7FA] px-2.5 py-1 text-xs font-semibold text-[#465970]">
                          {order.status}
                        </span>
                      ) : (
                        <select
                          aria-label={`Update status for ${order.id}`}
                          value={order.status}
                          onChange={(e) =>
                            updateOrderStatus(order.id, e.target.value as OrderStatus)
                          }
                          className="rounded-lg border border-[#D8E2EA] bg-white px-2.5 py-1 text-xs font-semibold text-[#061B3A] focus:border-[#008FD3] focus:outline-none"
                        >
                          {STATUS_OPTIONS.map((st) => (
                            <option key={st} value={st}>
                              {st}
                            </option>
                          ))}
                        </select>
                      )}
                    </td>
                    <td className="px-4 py-3.5 text-right font-semibold text-[#061B3A]">
                      {formatINR(order.amount)}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="inline-flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => void handleOpenInvoice(order.id)}
                          className="inline-flex items-center gap-1 rounded-lg border border-[#D8E2EA] px-2.5 py-1.5 text-[11px] font-semibold text-[#061B3A] hover:border-[#075CA8] hover:text-[#075CA8] cursor-pointer"
                        >
                          <FileText className="h-3.5 w-3.5" />
                          <span>Invoice</span>
                        </button>
                        {isBinView ? (
                          <>
                            <button
                              type="button"
                              onClick={() => void restoreOrder(order.id)}
                              className="inline-flex items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1.5 text-[11px] font-semibold text-emerald-700 hover:bg-emerald-100 cursor-pointer"
                            >
                              <ArchiveRestore className="h-3.5 w-3.5" />
                              <span>Restore</span>
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setConfirmAction({ type: 'permanent-delete', order })
                              }
                              className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-red-50 px-2.5 py-1.5 text-[11px] font-semibold text-red-700 hover:bg-red-100 cursor-pointer"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                              <span>Delete Forever</span>
                            </button>
                          </>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmAction({ type: 'bin', order })}
                            className="inline-flex items-center gap-1 rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-1.5 text-[11px] font-semibold text-amber-800 hover:bg-amber-100 cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            <span>Move to Bin</span>
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Inline Confirmation Modal (no window.confirm) */}
      {confirmAction && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="order-bin-dialog-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#061B3A]/50 p-4 backdrop-blur-xs"
        >
          <div className="w-full max-w-md rounded-2xl border border-[#D8E2EA] bg-white p-6 shadow-2xl">
            <div
              className={`flex h-11 w-11 items-center justify-center rounded-xl ${
                confirmAction.type === 'permanent-delete'
                  ? 'bg-red-50 text-red-600'
                  : 'bg-amber-50 text-amber-700'
              }`}
            >
              <AlertTriangle className="h-5 w-5" />
            </div>
            <h2
              id="order-bin-dialog-title"
              className="mt-4 font-display text-lg font-bold text-[#061B3A]"
            >
              {confirmAction.type === 'permanent-delete'
                ? `Permanently delete ${confirmAction.order.id}?`
                : `Move ${confirmAction.order.id} to Order Bin?`}
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-[#465970]">
              {confirmAction.type === 'permanent-delete'
                ? 'This will permanently erase the order, its items, invoice, payment, and tracking records from MySQL. This action cannot be undone.'
                : 'The order will be hidden from Active Orders and analytics, and safely kept in the Order Bin where you can restore it anytime or permanently delete it later.'}
            </p>
            <div className="mt-6 flex items-center justify-end gap-2.5">
              <button
                type="button"
                disabled={actionBusy}
                onClick={() => setConfirmAction(null)}
                className="rounded-xl border border-[#D8E2EA] bg-white px-4 py-2 text-xs font-semibold text-[#354B66] hover:bg-[#F5F7FA] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={actionBusy}
                onClick={() => void handleConfirmAction()}
                className={`rounded-xl px-4 py-2 text-xs font-semibold text-white transition disabled:opacity-60 cursor-pointer ${
                  confirmAction.type === 'permanent-delete'
                    ? 'bg-red-600 hover:bg-red-700'
                    : 'bg-amber-600 hover:bg-amber-700'
                }`}
              >
                {actionBusy
                  ? 'Processing...'
                  : confirmAction.type === 'permanent-delete'
                  ? 'Delete Permanently'
                  : 'Move to Bin'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Full-Page A4 Tax Invoice Viewer & Print Modal */}
      {invoiceOpen && (
        <FullPageInvoice
          invoice={invoiceDetail}
          loading={invoiceLoading}
          onClose={() => {
            setInvoiceOpen(false);
            setInvoiceDetail(null);
          }}
        />
      )}
    </div>
  );
};
