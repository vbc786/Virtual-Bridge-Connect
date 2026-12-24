import React, { useMemo, useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  Check,
  Copy,
  Download,
  ExternalLink,
  Eye,
  Link2,
  LogOut,
  MessageSquare,
  Printer,
  Search,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import {
  LEAD_STATUS_OPTIONS,
  SERVICE_OPTIONS,
  SITE_BASE_URL,
  TARGET_EMAIL,
} from '../data/siteData';
import {
  buildWhatsAppUrl,
  changeLeadStatus,
  changeReviewStatus,
  removeLead,
  removeReview,
  slugifyPartnerName,
} from '../services/backend';
import { ClientReview, LeadRecord, LeadStatus, ReviewStatus } from '../types';

interface AdminConsoleProps {
  leads: LeadRecord[];
  reviews: ClientReview[];
  averageRating: number;
  onLogout: () => void;
  onPreviewPartner: (slug: string) => void;
  onNotify: (msg: string, tone?: 'emerald' | 'cyan' | 'amber') => void;
}

const CHART_COLORS = ['#00FF66', '#00E5FF', '#38BDF8', '#A78BFA', '#FACC15', '#FB7185'];

const STATUS_BADGE_STYLE: Record<LeadStatus, string> = {
  New: 'border-[#00FF66]/45 bg-[#00FF66]/10 text-[#00FF66]',
  Contacted: 'border-[#00E5FF]/45 bg-[#00E5FF]/10 text-[#00E5FF]',
  'Proposal Sent': 'border-amber-400/45 bg-amber-400/10 text-amber-300',
  Closed: 'border-slate-500/45 bg-slate-500/10 text-slate-300',
};

function escapeCsvCell(value: string): string {
  const safe = String(value ?? '').replace(/"/g, '""');
  return `"${safe}"`;
}

export const AdminConsole: React.FC<AdminConsoleProps> = ({
  leads,
  reviews,
  averageRating,
  onLogout,
  onPreviewPartner,
  onNotify,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | LeadStatus>('All');
  const [inspectedLead, setInspectedLead] = useState<LeadRecord | null>(null);
  const [partnerInput, setPartnerInput] = useState('Steve');
  const [copiedLink, setCopiedLink] = useState(false);

  const partnerSlug = slugifyPartnerName(partnerInput || 'partner') || 'partner';
  const generatedPartnerUrl = `${SITE_BASE_URL}#${partnerSlug}`;

  // KPI metrics
  const kpis = useMemo(() => {
    const newCount = leads.filter((l) => l.status === 'New').length;
    const activeCount = leads.filter(
      (l) => l.status === 'Contacted' || l.status === 'Proposal Sent'
    ).length;
    const closedCount = leads.filter((l) => l.status === 'Closed').length;
    const approvedCount = reviews.filter((r) => r.status === 'Approved').length;
    return {
      total: leads.length,
      newCount,
      activeCount,
      closedCount,
      approvedCount,
    };
  }, [leads, reviews]);

  // 1. Recharts 30-day lead volume AreaChart data
  const trendData = useMemo(() => {
    const days: { key: string; label: string; leads: number }[] = [];
    const now = new Date();
    for (let i = 29; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(now.getDate() - i);
      const key = d.toISOString().slice(0, 10);
      const label = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      days.push({ key, label, leads: 0 });
    }
    const bucket = new Map<string, number>();
    leads.forEach((lead) => {
      const key = lead.createdAt.slice(0, 10);
      bucket.set(key, (bucket.get(key) || 0) + 1);
    });
    return days.map((entry) => ({
      ...entry,
      leads: bucket.get(entry.key) || 0,
    }));
  }, [leads]);

  // 2. Recharts traffic source Donut PieChart data
  const sourceData = useMemo(() => {
    const counts = new Map<string, number>();
    leads.forEach((lead) => {
      const source = (lead.referralSource || 'Direct').trim() || 'Direct';
      counts.set(source, (counts.get(source) || 0) + 1);
    });
    return Array.from(counts.entries())
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);
  }, [leads]);

  // 3. Recharts service demand BarChart data
  const serviceDemandData = useMemo(() => {
    const counts = new Map<string, number>();
    SERVICE_OPTIONS.forEach((s) => counts.set(s, 0));
    leads.forEach((lead) => {
      lead.services.forEach((service) => {
        counts.set(service, (counts.get(service) || 0) + 1);
      });
    });
    return Array.from(counts.entries()).map(([name, count]) => ({
      name: name
        .replace('Website Design & Development', 'Web Dev')
        .replace('Custom Software & SaaS Architecture', 'SaaS / Apps')
        .replace('Search Engine Optimization (SEO)', 'SEO')
        .replace('Graphic Design & Branding', 'Branding')
        .replace('Social Media & Growth', 'Social'),
      fullName: name,
      count,
    }));
  }, [leads]);

  // Filtered lead table rows
  const filteredLeads = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return leads.filter((lead) => {
      if (statusFilter !== 'All' && lead.status !== statusFilter) return false;
      if (!q) return true;
      return (
        lead.name.toLowerCase().includes(q) ||
        lead.email.toLowerCase().includes(q) ||
        lead.phone.toLowerCase().includes(q) ||
        lead.referralSource.toLowerCase().includes(q) ||
        lead.services.join(' ').toLowerCase().includes(q)
      );
    });
  }, [leads, searchQuery, statusFilter]);

  const handleCopyPartnerLink = async () => {
    try {
      await navigator.clipboard.writeText(generatedPartnerUrl);
      setCopiedLink(true);
      onNotify(`Copied partner link: ${generatedPartnerUrl}`, 'cyan');
      window.setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      onNotify('Copy blocked by browser — select the URL field to copy manually.', 'amber');
    }
  };

  const handleExportCsv = () => {
    const headers = [
      'ID',
      'Client Name',
      'Business Email',
      'Phone / WhatsApp',
      'Services',
      'Budget',
      'Multi-Business',
      'Referral Source',
      'Status',
      'Date',
      'Project Brief',
    ];
    const rows = filteredLeads.map((l) =>
      [
        l.id,
        l.name,
        l.email,
        l.phone,
        l.services.join('; '),
        l.budget,
        l.multiBusiness ? 'Yes' : 'No',
        l.referralSource,
        l.status,
        new Date(l.createdAt).toLocaleString(),
        l.brief,
      ]
        .map(escapeCsvCell)
        .join(',')
    );
    const csv = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `vbc-leads-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    onNotify('Exported filtered leads as CSV.', 'emerald');
  };

  const handleLeadStatusChange = async (id: string, status: LeadStatus) => {
    await changeLeadStatus(id, status);
    onNotify(`Lead status updated to ${status}.`, 'emerald');
  };

  const handleLeadDelete = async (id: string, name: string) => {
    await removeLead(id);
    if (inspectedLead?.id === id) setInspectedLead(null);
    onNotify(`Removed inquiry from ${name}.`, 'amber');
  };

  const handleReviewStatusChange = async (id: string, status: ReviewStatus) => {
    await changeReviewStatus(id, status);
    onNotify(`Review visibility set to ${status}.`, 'emerald');
  };

  const handleReviewDelete = async (id: string, clientName: string) => {
    await removeReview(id);
    onNotify(`Deleted review by ${clientName}.`, 'amber');
  };

  const reportDate = new Date().toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });

  return (
    <div className="min-h-screen bg-[#030706] pb-24 pt-28 sm:pt-32">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        {/* Print-Only Black & White Executive Header */}
        <div className="print-only mb-8 border-b-2 border-black pb-4">
          <div className="flex items-center gap-4">
            <img
              src="/vbc-logo.jpeg"
              alt="Virtual Bridge Connect Logo"
              className="h-16 w-16 shrink-0 rounded-full border border-black object-cover object-center"
            />
            <div>
              <h1 className="text-2xl font-bold text-black">
                Virtual Bridge Connect — Executive Operations Report
              </h1>
              <p className="mt-1 text-sm text-neutral-700">
                Generated: {reportDate} · Contact: {TARGET_EMAIL} · Total Inquiries: {kpis.total} ·
                CSAT: {averageRating.toFixed(1)} / 5.0 ({kpis.approvedCount} approved reviews)
              </p>
            </div>
          </div>
        </div>

        {/* Screen Header */}
        <div className="no-print flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div className="flex items-center gap-4">
            <div className="h-16 w-16 shrink-0 overflow-hidden rounded-full border border-[#00FF66]/35 bg-black shadow-[0_0_20px_rgba(0,255,102,0.18)]">
              <img
                src="/vbc-logo.jpeg"
                alt="Virtual Bridge Connect Logo"
                className="h-full w-full shrink-0 rounded-full object-cover object-center"
                decoding="async"
              />
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#00FF66]">
                Operations Console · Protected Session
              </p>
              <h1 className="mt-1.5 font-display text-3xl font-bold tracking-tight text-[#F8FAFC] sm:text-4xl">
                Pipeline Analytics &amp; Partner Controls
              </h1>
              <p className="mt-1 text-sm text-[#94A3B8]">
                Live lead intake, referral attribution, service demand charts, and CSAT review
                moderation.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-[#00FF66]/25 bg-[#080F0C] px-4 text-xs font-semibold text-[#F8FAFC] transition-colors hover:border-[#00FF66]/65"
            >
              <Download className="h-3.5 w-3.5 text-[#00FF66]" />
              Export CSV
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-[#00E5FF]/30 bg-[#080F0C] px-4 text-xs font-semibold text-[#F8FAFC] transition-colors hover:border-[#00E5FF]/70"
            >
              <Printer className="h-3.5 w-3.5 text-[#00E5FF]" />
              Print / PDF Report
            </button>
            <button
              type="button"
              onClick={onLogout}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-white/15 bg-[#080F0C] px-4 text-xs font-semibold text-[#94A3B8] transition-colors hover:border-amber-400/50 hover:text-amber-300"
            >
              <LogOut className="h-3.5 w-3.5" />
              Lock Console
            </button>
          </div>
        </div>

        {/* KPI Strip */}
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="vbc-panel rounded-2xl p-6">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#94A3B8]">
              Total Inquiries
            </p>
            <p className="mt-2 font-display text-3xl font-bold text-[#F8FAFC] tabular-nums">
              {kpis.total}
            </p>
            <p className="mt-1 text-xs text-[#00FF66]">Tracked across all channels</p>
          </div>

          <div className="vbc-panel rounded-2xl p-6">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#94A3B8]">
              New Queue
            </p>
            <p className="mt-2 font-display text-3xl font-bold text-[#00FF66] tabular-nums">
              {kpis.newCount}
            </p>
            <p className="mt-1 text-xs text-[#94A3B8]">Awaiting first outreach</p>
          </div>

          <div className="vbc-panel rounded-2xl p-6">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#94A3B8]">
              Active / Closed
            </p>
            <p className="mt-2 font-display text-3xl font-bold text-[#00E5FF] tabular-nums">
              {kpis.activeCount} <span className="text-lg text-[#64748B]">/</span>{' '}
              <span className="text-[#F8FAFC]">{kpis.closedCount}</span>
            </p>
            <p className="mt-1 text-xs text-[#94A3B8]">In progress vs completed deals</p>
          </div>

          <div className="vbc-panel rounded-2xl p-6">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#94A3B8]">
              Average CSAT
            </p>
            <p className="mt-2 flex items-center gap-2 font-display text-3xl font-bold text-[#F8FAFC] tabular-nums">
              {averageRating.toFixed(1)}
              <Star className="h-5 w-5 fill-[#FACC15] text-[#FACC15]" />
            </p>
            <p className="mt-1 text-xs text-[#94A3B8] tabular-nums">
              {kpis.approvedCount} published verified reviews
            </p>
          </div>
        </div>

        {/* Recharts 3-Chart Executive Analytics Grid */}
        <div className="mt-8 grid gap-6 lg:grid-cols-12">
          {/* 30-Day Incoming Lead Trend AreaChart */}
          <div className="vbc-panel rounded-2xl p-6 lg:col-span-12">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-display text-lg font-bold text-[#F8FAFC]">
                  30-Day Incoming Lead Volume
                </h2>
                <p className="text-xs text-[#94A3B8]">
                  Daily inquiry submissions across Direct and Partner referral routes
                </p>
              </div>
              <span className="text-xs font-semibold text-[#00FF66] tabular-nums">
                Rolling 30 days
              </span>
            </div>
            <div className="h-[250px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={trendData} margin={{ top: 10, right: 16, left: -18, bottom: 0 }}>
                  <defs>
                    <linearGradient id="leadAreaGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#00FF66" stopOpacity={0.38} />
                      <stop offset="95%" stopColor="#00FF66" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid stroke="rgba(148,163,184,0.12)" strokeDasharray="3 3" />
                  <XAxis
                    dataKey="label"
                    tick={{ fill: '#94A3B8', fontSize: 11 }}
                    tickLine={false}
                    axisLine={{ stroke: 'rgba(0,255,102,0.18)' }}
                    interval={4}
                  />
                  <YAxis
                    allowDecimals={false}
                    tick={{ fill: '#94A3B8', fontSize: 11 }}
                    tickLine={false}
                    axisLine={false}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#080F0C',
                      border: '1px solid rgba(0,255,102,0.35)',
                      borderRadius: '10px',
                      color: '#F8FAFC',
                      fontSize: '12px',
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="leads"
                    name="Inquiries"
                    stroke="#00FF66"
                    strokeWidth={2.2}
                    fill="url(#leadAreaGrad)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Traffic Source Allocation Donut PieChart */}
          <div className="vbc-panel rounded-2xl p-6 lg:col-span-5">
            <h2 className="font-display text-lg font-bold text-[#F8FAFC]">
              Traffic &amp; Referral Sources
            </h2>
            <p className="text-xs text-[#94A3B8]">Direct vs Dynamic Partner Terminals</p>
            <div className="mt-4 h-[260px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={sourceData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={58}
                    outerRadius={92}
                    paddingAngle={3}
                  >
                    {sourceData.map((entry, idx) => (
                      <Cell
                        key={entry.name}
                        fill={CHART_COLORS[idx % CHART_COLORS.length]}
                        stroke="#030706"
                        strokeWidth={2}
                      />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#080F0C',
                      border: '1px solid rgba(0,229,255,0.35)',
                      borderRadius: '10px',
                      color: '#F8FAFC',
                      fontSize: '12px',
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="mt-2 flex flex-wrap justify-center gap-x-4 gap-y-2 text-xs">
              {sourceData.map((item, idx) => (
                <div key={item.name} className="flex items-center gap-1.5 text-[#CBD5E1]">
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: CHART_COLORS[idx % CHART_COLORS.length] }}
                  />
                  <span>{item.name}</span>
                  <span className="font-semibold text-[#F8FAFC] tabular-nums">({item.value})</span>
                </div>
              ))}
            </div>
          </div>

          {/* Service Demand Breakdown BarChart */}
          <div className="vbc-panel rounded-2xl p-6 lg:col-span-7">
            <h2 className="font-display text-lg font-bold text-[#F8FAFC]">
              Service Demand Breakdown
            </h2>
            <p className="text-xs text-[#94A3B8]">
              Volume of requested capability cores across client inquiries
            </p>
            <div className="mt-4 h-[290px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={serviceDemandData}
                  margin={{ top: 12, right: 16, left: -18, bottom: 4 }}
                >
                  <CartesianGrid stroke="rgba(148,163,184,0.12)" strokeDasharray="3 3" />
                  <XAxis
                    dataKey="name"
                    tick={{ fill: '#CBD5E1', fontSize: 11.5 }}
                    tickLine={false}
                    axisLine={{ stroke: 'rgba(0,255,102,0.18)' }}
                  />
                  <YAxis
                    allowDecimals={false}
                    tick={{ fill: '#94A3B8', fontSize: 11 }}
                    tickLine={false}
                    axisLine={false}
                  />
                  <Tooltip
                    formatter={(value) => [value, 'Requests']}
                    labelFormatter={(_label, payload) =>
                      payload?.[0]?.payload?.fullName || String(_label)
                    }
                    contentStyle={{
                      backgroundColor: '#080F0C',
                      border: '1px solid rgba(0,255,102,0.35)',
                      borderRadius: '10px',
                      color: '#F8FAFC',
                      fontSize: '12px',
                    }}
                  />
                  <Bar dataKey="count" radius={[6, 6, 0, 0]} maxBarSize={56}>
                    {serviceDemandData.map((entry, idx) => (
                      <Cell key={entry.name} fill={CHART_COLORS[idx % CHART_COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Partner Link Generator Tool */}
        <section className="no-print vbc-panel mt-8 rounded-2xl p-6 sm:p-7">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div className="flex-1">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#00E5FF]">
                <Link2 className="h-4 w-4" />
                Dynamic Partner Link Generator
              </div>
              <p className="mt-1 text-sm text-[#94A3B8]">
                Generate an instant co-branded intake terminal for any referral partner.
              </p>
              <div className="mt-4 grid gap-3 sm:grid-cols-12">
                <input
                  type="text"
                  value={partnerInput}
                  onChange={(e) => setPartnerInput(e.target.value)}
                  placeholder="Partner name (e.g. Steve, Alex, Summit Media)"
                  className="vbc-input rounded-xl px-4 py-3 text-sm sm:col-span-4"
                />
                <input
                  type="text"
                  readOnly
                  value={generatedPartnerUrl}
                  aria-label="Generated partner URL"
                  className="vbc-input rounded-xl px-4 py-3 text-sm text-[#00FF66] sm:col-span-8"
                />
              </div>
            </div>

            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={handleCopyPartnerLink}
                className="vbc-btn-primary inline-flex min-h-[46px] items-center gap-2 rounded-xl px-5 text-xs font-bold uppercase tracking-[0.12em]"
              >
                {copiedLink ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                {copiedLink ? 'Copied' : 'Copy Link'}
              </button>
              <button
                type="button"
                onClick={() => onPreviewPartner(partnerSlug)}
                className="inline-flex min-h-[46px] items-center gap-2 rounded-xl border border-[#00E5FF]/35 bg-[#0D1612] px-5 text-xs font-semibold text-[#00E5FF] transition-colors hover:border-[#00E5FF]"
              >
                <ExternalLink className="h-4 w-4" />
                Preview Route
              </button>
            </div>
          </div>
        </section>

        {/* Lead Tracking Table */}
        <section className="vbc-panel mt-8 overflow-hidden rounded-2xl">
          <div className="flex flex-col gap-4 border-b border-[#00FF66]/15 p-6 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h2 className="font-display text-xl font-bold text-[#F8FAFC]">
                Lead Tracking Registry
              </h2>
              <p className="text-xs text-[#94A3B8] tabular-nums">
                Showing {filteredLeads.length} of {leads.length} records
              </p>
            </div>

            <div className="no-print flex flex-col gap-3 sm:flex-row sm:items-center">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search client, email, partner..."
                  className="vbc-input w-full rounded-xl py-2.5 pl-10 pr-4 text-xs sm:w-64"
                />
              </div>

              <div className="flex flex-wrap gap-1.5">
                {(['All', ...LEAD_STATUS_OPTIONS] as const).map((status) => (
                  <button
                    key={status}
                    type="button"
                    onClick={() => setStatusFilter(status)}
                    className={`min-h-[34px] rounded-lg px-3 text-xs font-semibold transition-colors ${
                      statusFilter === status
                        ? 'bg-[#00FF66] text-[#030706]'
                        : 'bg-[#0D1612] text-[#94A3B8] hover:text-[#F8FAFC]'
                    }`}
                  >
                    {status}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[#00FF66]/12 bg-[#050B09] text-xs font-semibold uppercase tracking-[0.14em] text-[#94A3B8]">
                  <th className="px-5 py-3.5">Client / Contact</th>
                  <th className="px-5 py-3.5">Services &amp; Scope</th>
                  <th className="px-5 py-3.5">Budget</th>
                  <th className="px-5 py-3.5">Source</th>
                  <th className="px-5 py-3.5">Date</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="no-print px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#00FF66]/10">
                {filteredLeads.map((lead) => (
                  <tr
                    key={lead.id}
                    className="transition-colors hover:bg-[#0D1612]/70"
                  >
                    <td className="px-5 py-4 align-top">
                      <p className="font-semibold text-[#F8FAFC]">{lead.name}</p>
                      <p className="mt-0.5 text-xs text-[#94A3B8]">{lead.email}</p>
                      <p className="mt-0.5 text-xs text-[#64748B] tabular-nums">{lead.phone}</p>
                    </td>
                    <td className="max-w-[260px] px-5 py-4 align-top">
                      <p className="text-xs leading-relaxed text-[#CBD5E1]">
                        {lead.services.join(' • ') || 'General Inquiry'}
                      </p>
                      {lead.multiBusiness && (
                        <span className="mt-1 inline-block rounded bg-[#00E5FF]/12 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.1em] text-[#00E5FF]">
                          Multi-Business Bundle
                        </span>
                      )}
                    </td>
                    <td className="px-5 py-4 align-top text-xs font-medium text-[#F8FAFC] tabular-nums">
                      {lead.budget}
                    </td>
                    <td className="px-5 py-4 align-top">
                      <span className="text-xs font-semibold text-[#00E5FF]">
                        {lead.referralSource}
                      </span>
                    </td>
                    <td className="px-5 py-4 align-top text-xs text-[#94A3B8] tabular-nums">
                      {new Date(lead.createdAt).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                      })}
                    </td>
                    <td className="px-5 py-4 align-top">
                      <select
                        value={lead.status}
                        aria-label={`Status for ${lead.name}`}
                        onChange={(e) =>
                          handleLeadStatusChange(lead.id, e.target.value as LeadStatus)
                        }
                        className={`rounded-lg border px-2.5 py-1.5 text-xs font-semibold outline-none ${STATUS_BADGE_STYLE[lead.status]}`}
                      >
                        {LEAD_STATUS_OPTIONS.map((opt) => (
                          <option
                            key={opt}
                            value={opt}
                            className="bg-[#080F0C] text-[#F8FAFC]"
                          >
                            {opt}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="no-print px-5 py-4 text-right align-top">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setInspectedLead(lead)}
                          aria-label={`View brief from ${lead.name}`}
                          className="rounded-lg border border-white/10 p-2 text-[#CBD5E1] transition-colors hover:border-[#00FF66]/50 hover:text-[#00FF66]"
                        >
                          <Eye className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleLeadDelete(lead.id, lead.name)}
                          aria-label={`Delete inquiry from ${lead.name}`}
                          className="rounded-lg border border-white/10 p-2 text-[#94A3B8] transition-colors hover:border-rose-400/50 hover:text-rose-300"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}

                {filteredLeads.length === 0 && (
                  <tr>
                    <td colSpan={7} className="px-5 py-12 text-center text-sm text-[#94A3B8]">
                      No matching inquiries found for the selected filters.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

        {/* CSAT Review Moderation Table */}
        <section className="no-print vbc-panel mt-8 overflow-hidden rounded-2xl">
          <div className="border-b border-[#00FF66]/15 p-6">
            <h2 className="font-display text-xl font-bold text-[#F8FAFC]">
              Client CSAT Review Moderation
            </h2>
            <p className="text-xs text-[#94A3B8]">
              Control which submitted reviews appear publicly on the homepage grid.
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[740px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[#00FF66]/12 bg-[#050B09] text-xs font-semibold uppercase tracking-[0.14em] text-[#94A3B8]">
                  <th className="px-5 py-3.5">Reviewer</th>
                  <th className="px-5 py-3.5">Rating</th>
                  <th className="px-5 py-3.5">Feedback</th>
                  <th className="px-5 py-3.5">Visibility</th>
                  <th className="px-5 py-3.5 text-right">Remove</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#00FF66]/10">
                {reviews.map((review) => (
                  <tr key={review.id} className="hover:bg-[#0D1612]/60">
                    <td className="px-5 py-4 align-top">
                      <p className="font-semibold text-[#F8FAFC]">{review.clientName}</p>
                      <p className="text-xs text-[#94A3B8]">{review.company}</p>
                      <p className="text-[11px] text-[#64748B]">{review.serviceType}</p>
                    </td>
                    <td className="px-5 py-4 align-top">
                      <span className="inline-flex items-center gap-1 font-semibold text-[#FACC15] tabular-nums">
                        {review.rating}.0
                        <Star className="h-3.5 w-3.5 fill-[#FACC15]" />
                      </span>
                    </td>
                    <td className="max-w-[360px] px-5 py-4 align-top text-xs leading-relaxed text-[#CBD5E1]">
                      &ldquo;{review.feedback}&rdquo;
                    </td>
                    <td className="px-5 py-4 align-top">
                      <select
                        value={review.status}
                        aria-label={`Moderation status for ${review.clientName}`}
                        onChange={(e) =>
                          handleReviewStatusChange(review.id, e.target.value as ReviewStatus)
                        }
                        className="vbc-input rounded-lg px-2.5 py-1.5 text-xs font-semibold"
                      >
                        <option value="Approved" className="bg-[#080F0C]">
                          Approved
                        </option>
                        <option value="Pending" className="bg-[#080F0C]">
                          Pending
                        </option>
                        <option value="Hidden" className="bg-[#080F0C]">
                          Hidden
                        </option>
                      </select>
                    </td>
                    <td className="px-5 py-4 text-right align-top">
                      <button
                        type="button"
                        onClick={() => handleReviewDelete(review.id, review.clientName)}
                        aria-label={`Delete review from ${review.clientName}`}
                        className="rounded-lg border border-white/10 p-2 text-[#94A3B8] transition-colors hover:border-rose-400/50 hover:text-rose-300"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      {/* Inspect Full Lead Brief Modal */}
      {inspectedLead && (
        <div
          className="no-print fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setInspectedLead(null)}
        >
          <div
            className="vbc-panel w-full max-w-xl rounded-2xl p-6 sm:p-8"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#00FF66]">
                  Full Inquiry Brief · {inspectedLead.referralSource}
                </p>
                <h3 className="mt-1 font-display text-2xl font-bold text-[#F8FAFC]">
                  {inspectedLead.name}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setInspectedLead(null)}
                aria-label="Close brief modal"
                className="rounded-lg border border-white/10 p-2 text-[#94A3B8] hover:text-[#F8FAFC]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-5 grid gap-3 rounded-xl bg-[#0D1612] p-4 text-xs sm:grid-cols-2">
              <div>
                <span className="text-[#64748B]">Email</span>
                <p className="mt-0.5 text-[#F8FAFC]">{inspectedLead.email}</p>
              </div>
              <div>
                <span className="text-[#64748B]">Phone / WhatsApp</span>
                <p className="mt-0.5 text-[#F8FAFC] tabular-nums">{inspectedLead.phone}</p>
              </div>
              <div>
                <span className="text-[#64748B]">Budget</span>
                <p className="mt-0.5 text-[#F8FAFC] tabular-nums">{inspectedLead.budget}</p>
              </div>
              <div>
                <span className="text-[#64748B]">Multi-Business Bundle</span>
                <p className="mt-0.5 text-[#00E5FF]">
                  {inspectedLead.multiBusiness ? 'Yes — Bulk pricing requested' : 'No'}
                </p>
              </div>
            </div>

            <div className="mt-5">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#94A3B8]">
                Requested Services
              </p>
              <p className="mt-1 text-sm text-[#F8FAFC]">
                {inspectedLead.services.join(' • ')}
              </p>
            </div>

            <div className="mt-5">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#94A3B8]">
                Project Goals &amp; Notes
              </p>
              <p className="mt-1.5 whitespace-pre-line rounded-xl border border-[#00FF66]/15 bg-[#050B09] p-4 text-sm leading-relaxed text-[#CBD5E1]">
                {inspectedLead.brief}
              </p>
            </div>

            <div className="mt-6 flex flex-wrap justify-end gap-3">
              <a
                href={buildWhatsAppUrl(inspectedLead)}
                target="_blank"
                rel="noopener noreferrer"
                className="vbc-btn-primary inline-flex min-h-[42px] items-center gap-2 rounded-xl px-5 text-xs font-bold uppercase tracking-[0.12em]"
              >
                <MessageSquare className="h-3.5 w-3.5" />
                Reply via WhatsApp
              </a>
              <button
                type="button"
                onClick={() => setInspectedLead(null)}
                className="min-h-[42px] rounded-xl border border-white/15 px-5 text-xs font-semibold text-[#CBD5E1] hover:text-[#F8FAFC]"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
