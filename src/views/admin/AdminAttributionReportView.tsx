'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Check,
  Copy,
  Globe,
  Link2,
  MousePointerClick,
  RefreshCw,
  ShoppingBag,
  TrendingUp,
  Users,
} from 'lucide-react';
import { api } from '../../services/api';
import { formatINR } from '../../data/catalog';
import { useStore } from '../../context/StoreContext';

type AttributionData = Awaited<ReturnType<typeof api.getAttributionAnalytics>>;

function formatSourceLabel(source: string): { label: string; badgeClass: string } {
  const s = (source || 'direct').toLowerCase();
  if (s === 'instagram') {
    return {
      label: 'Instagram',
      badgeClass: 'border-pink-200 bg-pink-50 text-pink-700',
    };
  }
  if (s === 'facebook') {
    return {
      label: 'Facebook',
      badgeClass: 'border-blue-200 bg-blue-50 text-blue-700',
    };
  }
  if (s === 'google') {
    return {
      label: 'Google',
      badgeClass: 'border-emerald-200 bg-emerald-50 text-emerald-700',
    };
  }
  if (s === 'whatsapp') {
    return {
      label: 'WhatsApp',
      badgeClass: 'border-green-200 bg-green-50 text-green-700',
    };
  }
  if (s === 'youtube') {
    return {
      label: 'YouTube',
      badgeClass: 'border-red-200 bg-red-50 text-red-700',
    };
  }
  if (s === 'direct') {
    return {
      label: 'Direct',
      badgeClass: 'border-[#D8E2EA] bg-[#F5F7FA] text-[#465970]',
    };
  }
  return {
    label: source,
    badgeClass: 'border-indigo-200 bg-indigo-50 text-indigo-700',
  };
}

export const AdminAttributionReportView: React.FC = () => {
  const { setAdminRoute, showToast } = useStore();
  const [days, setDays] = useState<number | 'all'>(30);
  const [data, setData] = useState<AttributionData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Built-in UTM Link Builder state
  const [builderBase, setBuilderBase] = useState('https://tbdwellness.com/products');
  const [builderSource, setBuilderSource] = useState('instagram');
  const [builderMedium, setBuilderMedium] = useState('paid_social');
  const [builderCampaign, setBuilderCampaign] = useState('coreaa_launch');
  const [builderContent, setBuilderContent] = useState('');
  const [copied, setCopied] = useState(false);

  const load = useCallback(async (range: number | 'all') => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.getAttributionAnalytics(range);
      setData(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load tracking report');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load(days);
  }, [days, load]);

  const generatedUrl = useMemo(() => {
    const cleanBase = builderBase.trim() || 'https://tbdwellness.com/';
    try {
      const url = new URL(cleanBase);
      if (builderSource.trim()) url.searchParams.set('utm_source', builderSource.trim().toLowerCase());
      if (builderMedium.trim()) url.searchParams.set('utm_medium', builderMedium.trim().toLowerCase());
      if (builderCampaign.trim()) {
        url.searchParams.set(
          'utm_campaign',
          builderCampaign.trim().toLowerCase().replace(/\s+/g, '_')
        );
      }
      if (builderContent.trim()) {
        url.searchParams.set(
          'utm_content',
          builderContent.trim().toLowerCase().replace(/\s+/g, '_')
        );
      }
      return url.toString();
    } catch {
      return cleanBase;
    }
  }, [builderBase, builderSource, builderMedium, builderCampaign, builderContent]);

  const handleCopyUrl = () => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      void navigator.clipboard.writeText(generatedUrl);
      setCopied(true);
      showToast('Tracked ad link copied to clipboard.');
      window.setTimeout(() => setCopied(false), 1800);
    }
  };

  const summary = data?.summary;
  const bySource = data?.bySource || [];
  const byCampaign = data?.byCampaign || [];
  const recentVisits = data?.recentVisits || [];

  return (
    <div className="space-y-6">
      {/* Header & Range Filter */}
      <div className="flex flex-col gap-3 rounded-2xl border border-[#D8E2EA] bg-white p-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-display text-base font-bold text-[#061B3A]">
            Ad &amp; Traffic Source Tracker
          </h2>
          <p className="mt-0.5 text-xs text-[#5A6C82]">
            First-party MySQL tracking for Instagram, Facebook, Google, and Direct visitors &amp; orders.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {([7, 30, 90, 'all'] as Array<number | 'all'>).map((range) => (
            <button
              key={String(range)}
              type="button"
              onClick={() => setDays(range)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                days === range
                  ? 'bg-[#075CA8] text-white'
                  : 'border border-[#D8E2EA] bg-[#F9F9FF] text-[#465970] hover:bg-[#E9F6FD]'
              }`}
            >
              {range === 'all' ? 'All Time' : `${range}d`}
            </button>
          ))}
          <button
            type="button"
            onClick={() => void load(days)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#D8E2EA] bg-white px-3 py-1.5 text-xs font-semibold text-[#061B3A] hover:bg-[#F5F7FA] cursor-pointer"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
          <button
            type="button"
            onClick={() => setAdminRoute('store-settings')}
            className="rounded-lg bg-[#061B3A] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#082B58] cursor-pointer"
          >
            Pixel &amp; GA4 Settings
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700">
          {error}
        </div>
      )}

      {/* KPI Cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
        {[
          {
            label: 'Total Visits',
            value: summary ? summary.totalVisits.toLocaleString('en-IN') : '—',
            icon: Globe,
          },
          {
            label: 'Unique Visitors',
            value: summary ? summary.uniqueSessions.toLocaleString('en-IN') : '—',
            icon: Users,
          },
          {
            label: 'Social / Ad Visits',
            value: summary ? summary.paidOrSocialVisits.toLocaleString('en-IN') : '—',
            icon: MousePointerClick,
          },
          {
            label: 'Active Orders',
            value: summary ? summary.totalOrders.toLocaleString('en-IN') : '—',
            icon: ShoppingBag,
          },
          {
            label: 'Conv. Rate',
            value: summary ? `${summary.conversionRate}%` : '—',
            icon: TrendingUp,
          },
        ].map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div
              key={kpi.label}
              className="rounded-2xl border border-[#D8E2EA] bg-white p-4 flex items-start justify-between gap-2"
            >
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wide text-[#5A6C82]">
                  {kpi.label}
                </p>
                <p className="mt-1.5 font-display text-xl font-bold text-[#061B3A] tabular-nums">
                  {kpi.value}
                </p>
              </div>
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#E9F6FD] text-[#075CA8]">
                <Icon className="h-4 w-4" />
              </div>
            </div>
          );
        })}
      </div>

      {/* Source Breakdown */}
      <div className="overflow-hidden rounded-2xl border border-[#D8E2EA] bg-white">
        <div className="border-b border-[#E6EEF5] px-5 py-4">
          <h3 className="font-display text-sm font-bold text-[#061B3A]">
            Visitors, Orders &amp; Revenue by Source
          </h3>
          <p className="text-[11px] text-[#5A6C82]">
            Automatically identifies Instagram, Facebook, Google, WhatsApp, and Direct traffic.
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#E6EEF5] bg-[#F9F9FF] text-[11px] font-semibold uppercase tracking-wider text-[#5A6C82]">
                <th className="px-5 py-3">Source</th>
                <th className="px-4 py-3 text-right">Visits</th>
                <th className="px-4 py-3 text-right">Unique</th>
                <th className="px-4 py-3 text-right">Orders</th>
                <th className="px-4 py-3 text-right">Conv. Rate</th>
                <th className="px-5 py-3 text-right">Revenue</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EDF2F7] tabular-nums">
              {bySource.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-10 text-center text-[#5A6C82]">
                    No tracked visits yet for this period. Visits and new orders will appear here automatically.
                  </td>
                </tr>
              ) : (
                bySource.map((row) => {
                  const meta = formatSourceLabel(row.source);
                  return (
                    <tr key={row.source} className="hover:bg-[#F9FBFF]">
                      <td className="px-5 py-3">
                        <span
                          className={`inline-flex rounded-md border px-2 py-0.5 text-[11px] font-semibold capitalize ${meta.badgeClass}`}
                        >
                          {meta.label}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right font-medium text-[#061B3A]">
                        {row.visits.toLocaleString('en-IN')}
                      </td>
                      <td className="px-4 py-3 text-right text-[#465970]">
                        {row.uniqueVisitors.toLocaleString('en-IN')}
                      </td>
                      <td className="px-4 py-3 text-right font-semibold text-[#075CA8]">
                        {row.orders.toLocaleString('en-IN')}
                      </td>
                      <td className="px-4 py-3 text-right text-[#465970]">{row.conversionRate}%</td>
                      <td className="px-5 py-3 text-right font-semibold text-[#061B3A]">
                        {formatINR(row.revenue)}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Campaign Breakdown & UTM Builder */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="overflow-hidden rounded-2xl border border-[#D8E2EA] bg-white">
          <div className="border-b border-[#E6EEF5] px-5 py-4">
            <h3 className="font-display text-sm font-bold text-[#061B3A]">
              Ad Campaign Performance
            </h3>
            <p className="text-[11px] text-[#5A6C82]">
              Tracks every link carrying `utm_campaign`, `fbclid`, or `gclid`.
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#E6EEF5] bg-[#F9F9FF] text-[11px] font-semibold uppercase tracking-wider text-[#5A6C82]">
                  <th className="px-5 py-3">Campaign</th>
                  <th className="px-3 py-3">Source</th>
                  <th className="px-3 py-3 text-right">Visits</th>
                  <th className="px-3 py-3 text-right">Orders</th>
                  <th className="px-5 py-3 text-right">Revenue</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EDF2F7] tabular-nums">
                {byCampaign.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-5 py-8 text-center text-[#5A6C82]">
                      No campaign-tagged ad clicks recorded yet. Use the UTM Link Builder to tag your IG/FB ads.
                    </td>
                  </tr>
                ) : (
                  byCampaign.map((row) => {
                    const meta = formatSourceLabel(row.source);
                    return (
                      <tr key={`${row.source}-${row.campaign}-${row.medium}`} className="hover:bg-[#F9FBFF]">
                        <td className="px-5 py-3">
                          <p className="font-semibold text-[#061B3A]">{row.campaign}</p>
                          <p className="text-[10px] text-[#64748B]">{row.medium}</p>
                        </td>
                        <td className="px-3 py-3">
                          <span
                            className={`inline-flex rounded-md border px-2 py-0.5 text-[10px] font-semibold ${meta.badgeClass}`}
                          >
                            {meta.label}
                          </span>
                        </td>
                        <td className="px-3 py-3 text-right">{row.visits}</td>
                        <td className="px-3 py-3 text-right font-semibold text-[#075CA8]">{row.orders}</td>
                        <td className="px-5 py-3 text-right font-semibold text-[#061B3A]">
                          {formatINR(row.revenue)}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Built-in UTM Link Builder */}
        <div className="rounded-2xl border border-[#D8E2EA] bg-white p-5 space-y-4">
          <div className="flex items-center gap-2 border-b border-[#E6EEF5] pb-3">
            <Link2 className="h-4 w-4 text-[#075CA8]" />
            <div>
              <h3 className="font-display text-sm font-bold text-[#061B3A]">
                Instagram / Facebook Ad Link Builder
              </h3>
              <p className="text-[11px] text-[#5A6C82]">
                Paste this URL in Meta Ads Manager as your Website URL.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="mb-1 block text-[11px] font-semibold text-[#354B66]">
                Destination Page
              </label>
              <select
                value={builderBase}
                onChange={(e) => setBuilderBase(e.target.value)}
                className="w-full rounded-xl border border-[#D8E2EA] bg-[#F9F9FF] px-3 py-2 text-xs text-[#061B3A] focus:border-[#008FD3] focus:bg-white focus:outline-none"
              >
                <option value="https://tbdwellness.com/">Homepage (COREAA™)</option>
                <option value="https://tbdwellness.com/products">All Products (/products)</option>
                <option value="https://tbdwellness.com/hepatox-a">HEPATOX-A (/hepatox-a)</option>
                <option value="https://tbdwellness.com/reviews">Reviews (/reviews)</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-semibold text-[#354B66]">
                Source (`utm_source`)
              </label>
              <select
                value={builderSource}
                onChange={(e) => setBuilderSource(e.target.value)}
                className="w-full rounded-xl border border-[#D8E2EA] bg-[#F9F9FF] px-3 py-2 text-xs text-[#061B3A] focus:border-[#008FD3] focus:bg-white focus:outline-none"
              >
                <option value="instagram">instagram</option>
                <option value="facebook">facebook</option>
                <option value="google">google</option>
                <option value="whatsapp">whatsapp</option>
                <option value="youtube">youtube</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-semibold text-[#354B66]">
                Medium (`utm_medium`)
              </label>
              <input
                type="text"
                value={builderMedium}
                onChange={(e) => setBuilderMedium(e.target.value)}
                placeholder="paid_social"
                className="w-full rounded-xl border border-[#D8E2EA] bg-[#F9F9FF] px-3 py-2 text-xs text-[#061B3A] focus:border-[#008FD3] focus:bg-white focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-semibold text-[#354B66]">
                Campaign Name
              </label>
              <input
                type="text"
                value={builderCampaign}
                onChange={(e) => setBuilderCampaign(e.target.value)}
                placeholder="coreaa_launch"
                className="w-full rounded-xl border border-[#D8E2EA] bg-[#F9F9FF] px-3 py-2 text-xs text-[#061B3A] focus:border-[#008FD3] focus:bg-white focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-semibold text-[#354B66]">
                Ad Creative (optional)
              </label>
              <input
                type="text"
                value={builderContent}
                onChange={(e) => setBuilderContent(e.target.value)}
                placeholder="reel_video_1"
                className="w-full rounded-xl border border-[#D8E2EA] bg-[#F9F9FF] px-3 py-2 text-xs text-[#061B3A] focus:border-[#008FD3] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div className="rounded-xl border border-[#D8E2EA] bg-[#F5F7FA] p-3">
            <p className="break-all font-mono text-[11px] text-[#061B3A]">{generatedUrl}</p>
            <button
              type="button"
              onClick={handleCopyUrl}
              className="mt-2.5 inline-flex items-center gap-1.5 rounded-lg bg-[#075CA8] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#082B58] cursor-pointer"
            >
              {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              {copied ? 'Copied!' : 'Copy Tracked Link'}
            </button>
          </div>
        </div>
      </div>

      {/* Recent Visits Log */}
      <div className="overflow-hidden rounded-2xl border border-[#D8E2EA] bg-white">
        <div className="border-b border-[#E6EEF5] px-5 py-4">
          <h3 className="font-display text-sm font-bold text-[#061B3A]">Recent Storefront Visits</h3>
          <p className="text-[11px] text-[#5A6C82]">Latest 25 visitor sessions recorded in MySQL.</p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#E6EEF5] bg-[#F9F9FF] text-[11px] font-semibold uppercase tracking-wider text-[#5A6C82]">
                <th className="px-5 py-3">Time</th>
                <th className="px-3 py-3">Source</th>
                <th className="px-3 py-3">Campaign</th>
                <th className="px-3 py-3">Landing Page</th>
                <th className="px-5 py-3">Device</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EDF2F7]">
              {recentVisits.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-5 py-8 text-center text-[#5A6C82]">
                    No recent visits recorded yet.
                  </td>
                </tr>
              ) : (
                recentVisits.map((v) => {
                  const meta = formatSourceLabel(v.utm_source);
                  return (
                    <tr key={v.id} className="hover:bg-[#F9FBFF]">
                      <td className="px-5 py-2.5 text-[11px] text-[#5A6C82] whitespace-nowrap">
                        {new Date(v.created_at).toLocaleString('en-IN', {
                          day: '2-digit',
                          month: 'short',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </td>
                      <td className="px-3 py-2.5">
                        <span
                          className={`inline-flex rounded-md border px-2 py-0.5 text-[10px] font-semibold ${meta.badgeClass}`}
                        >
                          {meta.label}
                        </span>
                      </td>
                      <td className="px-3 py-2.5 text-[#061B3A]">{v.utm_campaign || '—'}</td>
                      <td className="px-3 py-2.5 font-mono text-[11px] text-[#465970] max-w-[260px] truncate">
                        {v.landing_page || '/'}
                      </td>
                      <td className="px-5 py-2.5 capitalize text-[#5A6C82]">
                        {v.device_type || 'desktop'}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
