import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Code2,
  Cpu,
  Globe2,
  Handshake,
  Mail,
  MapPin,
  MessageSquare,
  ShieldCheck,
  Smartphone,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import {
  CORE_SERVICES,
  GROWTH_FRAMEWORKS,
  MOBILITY_SYSTEMS,
  TARGET_EMAIL,
  TECH_STACKS,
  TOPOLOGY_NODES,
  WHATSAPP_DISPLAY,
  WHATSAPP_NUMBER,
} from '../data/siteData';
import { LeadRecord, RouteView } from '../types';
import { InquiryForm } from './InquiryForm';

interface NavActionProps {
  onNavigate: (view: RouteView, preselectedService?: string) => void;
}

// ==================================================
// SERVICES VIEW (#services)
// ==================================================
export const ServicesView: React.FC<NavActionProps> = ({ onNavigate }) => {
  return (
    <div className="min-h-screen bg-[#030706] pb-24 pt-28 sm:pt-32">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="max-w-3xl">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#00FF66]">
            Capabilities &amp; Delivery
          </p>
          <h1 className="mt-3 font-display text-4xl font-bold tracking-tight text-[#F8FAFC] sm:text-5xl">
            Engineering, web platforms, and growth systems built under one roof.
          </h1>
          <p className="mt-4 text-base leading-relaxed text-[#94A3B8] sm:text-lg">
            Every engagement runs with Reston, VA scoping clarity and senior full-stack
            production in Lahore, Pakistan — clean handoff, full source ownership, and direct
            communication.
          </p>
        </div>

        <div className="mt-14 space-y-6">
          {CORE_SERVICES.map((service, idx) => (
            <article
              key={service.id}
              className="vbc-panel rounded-2xl p-7 transition-colors hover:border-[#00FF66]/45 sm:p-9"
            >
              <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
                <div className="lg:col-span-6">
                  <div className="flex items-center gap-3">
                    <span className="font-display text-sm font-bold text-[#00FF66] tabular-nums">
                      0{idx + 1}
                    </span>
                    <span className="h-px w-8 bg-[#00FF66]/35" />
                    <span className="text-xs uppercase tracking-[0.18em] text-[#94A3B8]">
                      {service.typicalTimeline}
                    </span>
                  </div>
                  <h2 className="mt-3 font-display text-2xl font-bold text-[#F8FAFC] sm:text-3xl">
                    {service.title}
                  </h2>
                  <p className="mt-3 text-sm leading-relaxed text-[#94A3B8] sm:text-base">
                    {service.summary}
                  </p>
                  <p className="mt-4 text-xs font-medium text-[#00E5FF]">
                    Typical scope: {service.startingScope}
                  </p>
                </div>

                <div className="lg:col-span-4">
                  <p className="mb-3 text-xs font-semibold uppercase tracking-[0.18em] text-[#94A3B8]">
                    Included Deliverables
                  </p>
                  <ul className="space-y-2.5 text-sm text-[#E2E8F0]">
                    {service.deliverables.map((item) => (
                      <li key={item} className="flex items-start gap-2.5">
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#00FF66]" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="flex lg:col-span-2 lg:justify-end">
                  <button
                    type="button"
                    onClick={() => onNavigate('contact', service.title)}
                    className="vbc-btn-primary inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl px-5 text-sm font-semibold lg:w-auto"
                  >
                    Request quote
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
};

// ==================================================
// TECH STACKS VIEW (#stacks)
// ==================================================
const STACK_CATEGORIES = [
  'All',
  'Frontend',
  'Backend & Cloud',
  'CMS & Commerce',
  'AI & Automation',
] as const;

export const StacksView: React.FC<NavActionProps> = ({ onNavigate }) => {
  const [activeTab, setActiveTab] = useState<(typeof STACK_CATEGORIES)[number]>('All');

  const filtered = useMemo(() => {
    if (activeTab === 'All') return TECH_STACKS;
    return TECH_STACKS.filter((entry) => entry.category === activeTab);
  }, [activeTab]);

  return (
    <div className="min-h-screen bg-[#030706] pb-24 pt-28 sm:pt-32">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#00E5FF]">
              Modern Tech Stacks
            </p>
            <h1 className="mt-3 font-display text-4xl font-bold tracking-tight text-[#F8FAFC] sm:text-5xl">
              Battle-tested tools chosen for speed, ownership, and clean handoff.
            </h1>
          </div>

          <div
            role="tablist"
            aria-label="Filter tech stacks"
            className="flex flex-wrap gap-2 rounded-xl border border-[#00FF66]/20 bg-[#080F0C] p-1.5"
          >
            {STACK_CATEGORIES.map((category) => {
              const isActive = activeTab === category;
              return (
                <button
                  key={category}
                  role="tab"
                  aria-selected={isActive}
                  type="button"
                  onClick={() => setActiveTab(category)}
                  className={`min-h-[38px] rounded-lg px-3.5 text-xs font-semibold transition-colors ${
                    isActive
                      ? 'bg-[#00FF66] text-[#030706]'
                      : 'text-[#94A3B8] hover:text-[#F8FAFC]'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((stack) => (
            <article
              key={stack.id}
              className="vbc-panel flex flex-col justify-between rounded-2xl p-6 transition-colors hover:border-[#00FF66]/45"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold uppercase tracking-[0.16em] text-[#00FF66]">
                    {stack.category}
                  </span>
                  <Code2 className="h-4 w-4 text-[#00E5FF]/80" />
                </div>
                <h2 className="mt-3 font-display text-xl font-bold text-[#F8FAFC]">
                  {stack.name}
                </h2>
                <p className="mt-2.5 text-sm leading-relaxed text-[#94A3B8]">
                  {stack.description}
                </p>
              </div>
              <div className="mt-5 flex flex-wrap gap-2 border-t border-[#00FF66]/12 pt-4">
                {stack.strengths.map((s) => (
                  <span
                    key={s}
                    className="rounded-md bg-[#0D1612] px-2.5 py-1 text-xs font-medium text-[#CBD5E1]"
                  >
                    {s}
                  </span>
                ))}
              </div>
            </article>
          ))}
        </div>

        <div className="mt-14 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#00FF66]/20 bg-[#080F0C] p-7">
          <div>
            <h3 className="font-display text-xl font-bold text-[#F8FAFC]">
              Have an existing codebase or preferred stack?
            </h3>
            <p className="mt-1 text-sm text-[#94A3B8]">
              We audit, rescue, and extend React, Next.js, WordPress, Shopify, Node.js, and
              cloud stacks without unnecessary rewrites.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('contact', 'Custom Software & SaaS Architecture')}
            className="vbc-btn-primary inline-flex min-h-[46px] items-center gap-2 rounded-xl px-6 text-sm font-semibold"
          >
            Discuss your stack
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

// ==================================================
// MOBILITY & ERP VIEW (#mobility)
// ==================================================
export const MobilityView: React.FC<NavActionProps> = ({ onNavigate }) => {
  return (
    <div className="min-h-screen bg-[#030706] pb-24 pt-28 sm:pt-32">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="max-w-3xl">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#00FF66]">
            Mobility &amp; Enterprise Operations
          </p>
          <h1 className="mt-3 font-display text-4xl font-bold tracking-tight text-[#F8FAFC] sm:text-5xl">
            Mobile apps and custom back-office portals that remove manual busywork.
          </h1>
          <p className="mt-4 text-base leading-relaxed text-[#94A3B8] sm:text-lg">
            From customer-facing iOS/Android apps to technician dispatch boards and billing
            portals, we unify field operations with your web platform.
          </p>
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-2">
          {MOBILITY_SYSTEMS.map((item) => (
            <article
              key={item.id}
              className="vbc-panel rounded-2xl p-7 transition-colors hover:border-[#00FF66]/45 sm:p-8"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-[0.18em] text-[#00E5FF]">
                  {item.subtitle}
                </span>
                <Smartphone className="h-5 w-5 text-[#00FF66]" />
              </div>
              <h2 className="mt-3 font-display text-2xl font-bold text-[#F8FAFC]">
                {item.title}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#94A3B8]">
                {item.description}
              </p>
              <ul className="mt-6 grid gap-2.5 border-t border-[#00FF66]/12 pt-5 text-sm text-[#E2E8F0]">
                {item.capabilities.map((cap) => (
                  <li key={cap} className="flex items-center gap-2.5">
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-[#00FF66]" />
                    {cap}
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>

        <div className="mt-12 flex justify-start">
          <button
            type="button"
            onClick={() => onNavigate('contact', 'Custom Software & SaaS Architecture')}
            className="vbc-btn-primary inline-flex min-h-[48px] items-center gap-2 rounded-xl px-7 text-sm font-semibold"
          >
            Scope a mobile app or portal
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

// ==================================================
// INTEGRATION & ARCHITECTURE TOPOLOGY (#integration)
// ==================================================
const TOPOLOGY_EDGES: [string, string][] = [
  ['client-edge', 'gateway'],
  ['client-edge', 'firestore'],
  ['gateway', 'alerts'],
  ['firestore', 'console'],
  ['gateway', 'firestore'],
];

export const IntegrationView: React.FC<NavActionProps> = ({ onNavigate }) => {
  const [selectedId, setSelectedId] = useState<string>(TOPOLOGY_NODES[0].id);

  const selectedNode =
    TOPOLOGY_NODES.find((node) => node.id === selectedId) ?? TOPOLOGY_NODES[0];

  const getNodeById = (id: string) => TOPOLOGY_NODES.find((n) => n.id === id)!;

  return (
    <div className="min-h-screen bg-[#030706] pb-24 pt-28 sm:pt-32">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="max-w-3xl">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#00E5FF]">
            System Integration &amp; Architecture
          </p>
          <h1 className="mt-3 font-display text-4xl font-bold tracking-tight text-[#F8FAFC] sm:text-5xl">
            How every inquiry, webhook, and partner referral moves in real time.
          </h1>
          <p className="mt-4 text-base leading-relaxed text-[#94A3B8]">
            Select any architecture node below to inspect the exact delivery layer powering
            Virtual Bridge Connect and our client builds.
          </p>
        </div>

        <div className="mt-12 grid gap-6 lg:grid-cols-12">
          {/* Interactive SVG Topology Canvas */}
          <div className="vbc-panel rounded-2xl p-4 sm:p-6 lg:col-span-8">
            <div className="mb-3 flex items-center justify-between px-2">
              <span className="text-xs font-semibold uppercase tracking-[0.18em] text-[#94A3B8]">
                Live Pipeline Topology
              </span>
              <span className="text-xs text-[#00FF66]">Click a node to inspect</span>
            </div>

            <div className="vbc-grid-pattern overflow-x-auto rounded-xl border border-[#00FF66]/15 bg-[#050B09] p-2">
              <svg
                viewBox="0 0 740 330"
                className="h-auto w-full min-w-[600px]"
                role="img"
                aria-label="Interactive system integration topology diagram"
              >
                <defs>
                  <linearGradient id="edgeGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#00FF66" stopOpacity="0.8" />
                    <stop offset="100%" stopColor="#00E5FF" stopOpacity="0.7" />
                  </linearGradient>
                  <filter id="nodeGlow" x="-40%" y="-40%" width="180%" height="180%">
                    <feGaussianBlur stdDeviation="4" result="blur" />
                    <feMerge>
                      <feMergeNode in="blur" />
                      <feMergeNode in="SourceGraphic" />
                    </feMerge>
                  </filter>
                </defs>

                {/* Edges */}
                {TOPOLOGY_EDGES.map(([fromId, toId]) => {
                  const from = getNodeById(fromId);
                  const to = getNodeById(toId);
                  const isHighlighted = selectedId === fromId || selectedId === toId;
                  return (
                    <g key={`${fromId}-${toId}`}>
                      <line
                        x1={from.x}
                        y1={from.y}
                        x2={to.x}
                        y2={to.y}
                        stroke={isHighlighted ? 'url(#edgeGrad)' : 'rgba(0,255,102,0.22)'}
                        strokeWidth={isHighlighted ? 2.6 : 1.5}
                        strokeDasharray={isHighlighted ? '0' : '6 6'}
                      />
                      {isHighlighted && (
                        <circle r="3.5" fill="#00FF66">
                          <animateMotion
                            dur="2.4s"
                            repeatCount="indefinite"
                            path={`M${from.x},${from.y} L${to.x},${to.y}`}
                          />
                        </circle>
                      )}
                    </g>
                  );
                })}

                {/* Clickable Nodes */}
                {TOPOLOGY_NODES.map((node) => {
                  const active = node.id === selectedId;
                  return (
                    <g
                      key={node.id}
                      transform={`translate(${node.x}, ${node.y})`}
                      onClick={() => setSelectedId(node.id)}
                      className="cursor-pointer"
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          setSelectedId(node.id);
                        }
                      }}
                    >
                      <rect
                        x="-88"
                        y="-36"
                        width="176"
                        height="72"
                        rx="12"
                        fill={active ? '#0D1F18' : '#080F0C'}
                        stroke={active ? '#00FF66' : 'rgba(0, 255, 102, 0.3)'}
                        strokeWidth={active ? 2 : 1.2}
                        filter={active ? 'url(#nodeGlow)' : undefined}
                      />
                      <text
                        y="-8"
                        textAnchor="middle"
                        fill={active ? '#00FF66' : '#00E5FF'}
                        fontSize="10"
                        fontWeight="600"
                        style={{ letterSpacing: '0.12em', textTransform: 'uppercase' }}
                      >
                        {node.layer}
                      </text>
                      <text
                        y="13"
                        textAnchor="middle"
                        fill="#F8FAFC"
                        fontSize="12.5"
                        fontWeight="700"
                      >
                        {node.label}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>
          </div>

          {/* Detail Inspection Panel */}
          <aside className="vbc-panel flex flex-col justify-between rounded-2xl p-6 sm:p-8 lg:col-span-4">
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#00FF66]">
                <Cpu className="h-4 w-4" />
                {selectedNode.layer}
              </div>
              <h2 className="mt-3 font-display text-2xl font-bold text-[#F8FAFC]">
                {selectedNode.label}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#94A3B8]">
                {selectedNode.summary}
              </p>

              <div className="mt-6">
                <p className="mb-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#94A3B8]">
                  Core Technologies
                </p>
                <div className="flex flex-wrap gap-2">
                  {selectedNode.technologies.map((tech) => (
                    <span
                      key={tech}
                      className="rounded-md border border-[#00FF66]/25 bg-[#0D1612] px-2.5 py-1 text-xs font-medium text-[#E2E8F0]"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>

              <div className="mt-6 rounded-xl border border-[#00E5FF]/25 bg-[#0D1612] p-4">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#00E5FF]">
                  Business Outcome
                </p>
                <p className="mt-1 text-sm text-[#F8FAFC]">{selectedNode.outcome}</p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onNavigate('contact', 'Custom Software & SaaS Architecture')}
              className="vbc-btn-primary mt-7 inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl text-sm font-semibold"
            >
              Build a connected system
              <ArrowRight className="h-4 w-4" />
            </button>
          </aside>
        </div>
      </div>
    </div>
  );
};

// ==================================================
// MARKETING & SEO VIEW (#marketing)
// ==================================================
export const MarketingView: React.FC<NavActionProps> = ({ onNavigate }) => {
  return (
    <div className="min-h-screen bg-[#030706] pb-24 pt-28 sm:pt-32">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="max-w-3xl">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#00FF66]">
            Growth, SEO &amp; Brand Systems
          </p>
          <h1 className="mt-3 font-display text-4xl font-bold tracking-tight text-[#F8FAFC] sm:text-5xl">
            Visibility and creative identity built to turn searches into booked quotes.
          </h1>
          <p className="mt-4 text-base leading-relaxed text-[#94A3B8] sm:text-lg">
            We connect technical SEO, clean brand design, and direct inquiry attribution so you
            know which channels produce real revenue.
          </p>
        </div>

        <div className="mt-12 grid gap-6 lg:grid-cols-3">
          {GROWTH_FRAMEWORKS.map((framework) => (
            <article
              key={framework.id}
              className="vbc-panel flex flex-col justify-between rounded-2xl p-7 transition-colors hover:border-[#00FF66]/45"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-[0.18em] text-[#00E5FF]">
                    {framework.channel}
                  </span>
                  <TrendingUp className="h-4 w-4 text-[#00FF66]" />
                </div>
                <h2 className="mt-3 font-display text-2xl font-bold text-[#F8FAFC]">
                  {framework.title}
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-[#94A3B8]">
                  {framework.description}
                </p>

                <ul className="mt-6 space-y-2.5 border-t border-[#00FF66]/12 pt-5 text-sm text-[#E2E8F0]">
                  {framework.tactics.map((tactic) => (
                    <li key={tactic} className="flex items-start gap-2.5">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#00FF66]" />
                      <span>{tactic}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <p className="mt-6 rounded-lg bg-[#0D1612] px-4 py-3 text-xs font-medium text-[#00FF66]">
                Outcome: {framework.outcome}
              </p>
            </article>
          ))}
        </div>

        <div className="mt-14 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#00FF66]/20 bg-[#080F0C] p-7">
          <div>
            <h3 className="font-display text-xl font-bold text-[#F8FAFC]">
              Need SEO, branding, and a site launched together?
            </h3>
            <p className="mt-1 text-sm text-[#94A3B8]">
              Ask about our multi-service and multi-business bundle discounts.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('contact', 'Search Engine Optimization (SEO)')}
            className="vbc-btn-primary inline-flex min-h-[46px] items-center gap-2 rounded-xl px-6 text-sm font-semibold"
          >
            Request a growth audit
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

// ==================================================
// CONTACT US VIEW (#contact / #intake)
// ==================================================
interface ContactViewProps {
  preselectedService?: string;
  onSubmitted?: (lead: LeadRecord) => void;
  onNotify: (msg: string, tone?: 'emerald' | 'cyan' | 'amber') => void;
}

export const ContactView: React.FC<ContactViewProps> = ({
  preselectedService,
  onSubmitted,
  onNotify,
}) => {
  return (
    <div className="min-h-screen bg-[#030706] pb-24 pt-28 sm:pt-32">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="max-w-3xl">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#00FF66]">
            Contact Us
          </p>
          <h1 className="mt-3 font-display text-4xl font-bold tracking-tight text-[#F8FAFC] sm:text-5xl">
            Get in touch with our team
          </h1>
          <p className="mt-3 text-base leading-relaxed text-[#94A3B8] sm:text-lg">
            Direct, secure inquiry to our senior technical team. Share your scope and we will
            send a tailored timeline and formal quotation to your business email.
          </p>
        </div>

        <div className="mt-12 grid gap-8 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-8">
            <InquiryForm
              referralSource="Direct"
              preselectedService={preselectedService}
              accent="emerald"
              onSubmitted={onSubmitted}
              onNotify={onNotify}
            />
          </div>

          <aside className="space-y-5 lg:col-span-4">
            <div className="vbc-panel rounded-2xl p-6">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#00FF66]">
                Direct Channels
              </p>
              <div className="mt-4 space-y-4 text-sm">
                <a
                  href={`mailto:${TARGET_EMAIL}`}
                  className="flex items-start gap-3 text-[#CBD5E1] transition-colors hover:text-[#00FF66]"
                >
                  <Mail className="mt-0.5 h-4 w-4 shrink-0 text-[#00FF66]" />
                  <span className="break-all">{TARGET_EMAIL}</span>
                </a>
                <a
                  href={`https://wa.me/${WHATSAPP_NUMBER}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-start gap-3 text-[#CBD5E1] transition-colors hover:text-[#00FF66]"
                >
                  <MessageSquare className="mt-0.5 h-4 w-4 shrink-0 text-[#00FF66]" />
                  <span>WhatsApp: {WHATSAPP_DISPLAY}</span>
                </a>
              </div>
            </div>

            <div className="vbc-panel rounded-2xl p-6">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#00E5FF]">
                Global Operating Nodes
              </p>
              <div className="mt-4 space-y-4 text-sm text-[#94A3B8]">
                <div className="flex items-start gap-3">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#00E5FF]" />
                  <div>
                    <p className="font-semibold text-[#F8FAFC]">Reston, Virginia (US)</p>
                    <p className="mt-0.5 text-xs">
                      Strategic client node, project scoping, and executive alignment
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Globe2 className="mt-0.5 h-4 w-4 shrink-0 text-[#00FF66]" />
                  <div>
                    <p className="font-semibold text-[#F8FAFC]">Lahore, Pakistan</p>
                    <p className="mt-0.5 text-xs">
                      Full-stack engineering operations, QA, UI/UX, and SEO production
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3 border-t border-[#00FF66]/12 pt-4">
                  <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#00FF66]" />
                  <p className="text-xs">
                    Overlapping US Eastern &amp; PKT hours with same-day response on new
                    quotation requests.
                  </p>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
};

// ==================================================
// UNIVERSAL DYNAMIC PARTNER TERMINAL (/#steve, /#alex, /#any_partner)
// ==================================================
interface PartnerTerminalViewProps {
  partnerDisplayName: string;
  onSubmitted?: (lead: LeadRecord) => void;
  onNotify: (msg: string, tone?: 'emerald' | 'cyan' | 'amber') => void;
}

export const PartnerTerminalView: React.FC<PartnerTerminalViewProps> = ({
  partnerDisplayName,
  onSubmitted,
  onNotify,
}) => {
  return (
    <div className="min-h-screen bg-[#030706] pb-24 pt-28 sm:pt-32">
      <div className="mx-auto max-w-5xl px-5 sm:px-8">
        {/* Co-Branded Partner Trust Banner */}
        <div className="mb-8 rounded-2xl border border-[#00E5FF]/35 bg-[#071315] p-6 sm:p-8">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:gap-6">
            <div className="h-20 w-20 shrink-0 overflow-hidden rounded-full border border-[#00FF66]/35 bg-black shadow-[0_0_20px_rgba(0,255,102,0.18)]">
              <img
                src="/vbc-logo.jpeg"
                alt="Virtual Bridge Connect Logo"
                className="h-full w-full shrink-0 rounded-full object-cover object-center"
                decoding="async"
              />
            </div>

            <div className="min-w-0">
              <div className="inline-flex items-center gap-2 rounded-lg border border-[#00E5FF]/35 bg-[#00E5FF]/10 px-3.5 py-1.5 text-xs font-bold uppercase tracking-[0.16em] text-[#00E5FF]">
                <Handshake className="h-3.5 w-3.5" />
                Exclusive Tech Partner: {partnerDisplayName.toUpperCase()} &times; Virtual Bridge
                Connect
              </div>

              <h1 className="mt-3 font-display text-3xl font-bold tracking-tight text-[#F8FAFC] sm:text-4xl lg:text-[42px] lg:leading-[1.12]">
                Priority project scoping for clients referred by{' '}
                <span className="text-[#00FF66]">{partnerDisplayName}</span>.
              </h1>
            </div>
          </div>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#94A3B8] sm:text-base">
            You are on a private referral intake portal. Your inquiry is automatically tagged
            to <span className="font-semibold text-[#F8FAFC]">{partnerDisplayName}</span> for
            priority review by our senior engineering leads across Reston, VA and Lahore,
            Pakistan.
          </p>

          <div className="mt-6 grid gap-3 sm:grid-cols-3">
            <div className="flex items-center gap-2.5 rounded-xl border border-[#00FF66]/15 bg-[#080F0C] px-4 py-3 text-xs text-[#CBD5E1]">
              <ShieldCheck className="h-4 w-4 shrink-0 text-[#00FF66]" />
              <span>Private partner attribution</span>
            </div>
            <div className="flex items-center gap-2.5 rounded-xl border border-[#00FF66]/15 bg-[#080F0C] px-4 py-3 text-xs text-[#CBD5E1]">
              <Sparkles className="h-4 w-4 shrink-0 text-[#00E5FF]" />
              <span>Formal quotation via email</span>
            </div>
            <div className="flex items-center gap-2.5 rounded-xl border border-[#00FF66]/15 bg-[#080F0C] px-4 py-3 text-xs text-[#CBD5E1]">
              <MessageSquare className="h-4 w-4 shrink-0 text-[#00FF66]" />
              <span>Direct WhatsApp follow-up</span>
            </div>
          </div>
        </div>

        <InquiryForm
          referralSource={partnerDisplayName}
          accent="cyan"
          onSubmitted={onSubmitted}
          onNotify={onNotify}
        />
      </div>
    </div>
  );
};
