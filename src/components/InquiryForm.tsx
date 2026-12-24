import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  Building2,
  Check,
  CheckCircle2,
  DollarSign,
  Layers,
  Mail,
  MessageSquare,
  Phone,
  RotateCcw,
  Send,
  User,
} from 'lucide-react';
import {
  BUDGET_OPTIONS,
  SERVICE_OPTIONS,
  TARGET_EMAIL,
  WHATSAPP_DISPLAY,
} from '../data/siteData';
import { buildMailtoUrl, buildWhatsAppUrl, createLead } from '../services/backend';
import { LeadRecord } from '../types';

interface InquiryFormProps {
  referralSource?: string;
  preselectedService?: string;
  accent?: 'emerald' | 'cyan';
  onSubmitted?: (lead: LeadRecord) => void;
  onNotify: (msg: string, tone?: 'emerald' | 'cyan' | 'amber') => void;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export const InquiryForm: React.FC<InquiryFormProps> = ({
  referralSource = 'Direct',
  preselectedService,
  accent = 'emerald',
  onSubmitted,
  onNotify,
}) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [services, setServices] = useState<string[]>(
    preselectedService ? [preselectedService] : ['Website Design & Development']
  );
  const [budget, setBudget] = useState<string>(BUDGET_OPTIONS[2]);
  const [multiBusiness, setMultiBusiness] = useState(false);
  const [brief, setBrief] = useState('');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedLead, setSubmittedLead] = useState<LeadRecord | null>(null);
  const [savedToCloud, setSavedToCloud] = useState(false);
  const [errors, setErrors] = useState<{
    name?: string;
    email?: string;
    phone?: string;
    services?: string;
  }>({});
  const [briefHint, setBriefHint] = useState(false);

  const submittingRef = useRef(false);
  const nameInputRef = useRef<HTMLInputElement>(null);
  const emailInputRef = useRef<HTMLInputElement>(null);
  const phoneInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (preselectedService) {
      setServices((prev) =>
        prev.includes(preselectedService) ? prev : [...prev, preselectedService]
      );
    }
  }, [preselectedService]);

  const isCyan = accent === 'cyan';
  const labelColor = isCyan ? 'text-[#00E5FF]' : 'text-[#00FF66]';
  const iconAccent = isCyan ? 'text-[#00E5FF]/80' : 'text-[#00FF66]/80';
  const checkboxActive = isCyan
    ? 'border-[#00E5FF]/70 bg-[#00E5FF]/12 text-[#F8FAFC]'
    : 'border-[#00FF66]/70 bg-[#00FF66]/12 text-[#F8FAFC]';

  const toggleService = (service: string) => {
    setServices((prev) =>
      prev.includes(service) ? prev.filter((item) => item !== service) : [...prev, service]
    );
    if (errors.services) {
      setErrors((prev) => ({ ...prev, services: undefined }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submittingRef.current) return;

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const trimmedPhone = phone.trim();
    const trimmedBrief = brief.trim();

    const nextErrors: typeof errors = {};
    if (!trimmedName) {
      nextErrors.name = 'Please enter your name or company name.';
    }
    if (!trimmedEmail || !EMAIL_PATTERN.test(trimmedEmail)) {
      nextErrors.email = 'Please enter a valid business email (name@domain.com).';
    }
    if (!trimmedPhone) {
      nextErrors.phone = 'Please provide a phone or WhatsApp number for quick follow-up.';
    }
    if (services.length === 0) {
      nextErrors.services = 'Select at least one capability core or service.';
    }

    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      if (nextErrors.name) nameInputRef.current?.focus();
      else if (nextErrors.email) emailInputRef.current?.focus();
      else if (nextErrors.phone) phoneInputRef.current?.focus();
      onNotify('Please complete the highlighted required fields before sending.', 'amber');
      return;
    }

    // Soft hint only — NEVER blocks submission
    const isBriefShort = trimmedBrief.length < 10;
    setBriefHint(isBriefShort);

    submittingRef.current = true;
    setIsSubmitting(true);

    try {
      const payload = {
        name: trimmedName,
        email: trimmedEmail,
        phone: trimmedPhone,
        services,
        budget,
        multiBusiness,
        brief:
          trimmedBrief ||
          'Requested direct consultation and formal quotation via intake form.',
        referralSource: referralSource || 'Direct',
      };

      const result = await createLead(payload);
      setSubmittedLead(result.lead);
      setSavedToCloud(result.savedToCloud);
      onSubmitted?.(result.lead);

      if (result.savedToCloud) {
        onNotify(
          `✓ Inquiry dispatched to ${TARGET_EMAIL} & recorded in Firestore`,
          'emerald'
        );
      } else {
        onNotify(
          `✓ Inquiry dispatched to ${TARGET_EMAIL} & recorded in secure local queue`,
          'emerald'
        );
      }
    } catch {
      onNotify(
        'Could not reach the remote endpoint right now. Use the WhatsApp or email button below.',
        'amber'
      );
    } finally {
      setIsSubmitting(false);
      submittingRef.current = false;
    }
  };

  const resetForm = () => {
    setSubmittedLead(null);
    setName('');
    setEmail('');
    setPhone('');
    setServices(preselectedService ? [preselectedService] : ['Website Design & Development']);
    setBudget(BUDGET_OPTIONS[2]);
    setMultiBusiness(false);
    setBrief('');
    setErrors({});
    setBriefHint(false);
  };

  if (submittedLead) {
    const whatsappUrl = buildWhatsAppUrl(submittedLead);
    const mailtoUrl = buildMailtoUrl(submittedLead);

    return (
      <div className="vbc-panel rounded-2xl p-7 sm:p-9">
        <div className="flex items-start gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[#00FF66]/40 bg-[#00FF66]/12 text-[#00FF66]">
            <CheckCircle2 className="h-6 w-6" />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#00FF66]">
              Inquiry Received
            </p>
            <h3 className="mt-1.5 font-display text-2xl font-bold text-[#F8FAFC]">
              Thank you, {submittedLead.name}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#94A3B8]">
              Your brief has been routed to{' '}
              <span className="font-medium text-[#F8FAFC]">{TARGET_EMAIL}</span>
              {savedToCloud
                ? ' and recorded directly in Firestore.'
                : ' and logged locally while our cloud queue syncs.'}{' '}
              Our senior technical team responds promptly with scoping details and a formal
              quotation sent to{' '}
              <span className="font-medium text-[#F8FAFC]">{submittedLead.email}</span>.
            </p>
          </div>
        </div>

        <div className="mt-6 rounded-xl border border-[#00FF66]/20 bg-[#0D1612] p-5">
          <div className="grid gap-3 text-sm sm:grid-cols-2">
            <div>
              <span className="text-xs uppercase tracking-[0.16em] text-[#94A3B8]">
                Referral Channel
              </span>
              <p className="mt-0.5 font-medium text-[#00E5FF]">
                {submittedLead.referralSource}
              </p>
            </div>
            <div>
              <span className="text-xs uppercase tracking-[0.16em] text-[#94A3B8]">
                Budget Spectrum
              </span>
              <p className="mt-0.5 font-medium text-[#F8FAFC] tabular-nums">
                {submittedLead.budget}
                {submittedLead.multiBusiness ? ' · Multi-Business Bundle' : ''}
              </p>
            </div>
            <div className="sm:col-span-2">
              <span className="text-xs uppercase tracking-[0.16em] text-[#94A3B8]">
                Requested Services
              </span>
              <p className="mt-0.5 font-medium text-[#F8FAFC]">
                {submittedLead.services.join(' • ')}
              </p>
            </div>
          </div>
        </div>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="vbc-btn-primary inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl px-6 text-sm font-semibold"
          >
            <MessageSquare className="h-4 w-4" />
            Open in WhatsApp ({WHATSAPP_DISPLAY})
          </a>
          <a
            href={mailtoUrl}
            className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-[#00FF66]/30 bg-[#0D1612] px-5 text-sm font-medium text-[#F8FAFC] transition-colors hover:border-[#00FF66]/70"
          >
            <Mail className="h-4 w-4 text-[#00FF66]" />
            Send via Email App
          </a>
          <button
            type="button"
            onClick={resetForm}
            className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-white/10 px-5 text-sm font-medium text-[#94A3B8] transition-colors hover:border-white/25 hover:text-[#F8FAFC]"
          >
            <RotateCcw className="h-4 w-4" />
            Send another inquiry
          </button>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="vbc-panel rounded-2xl p-6 sm:p-8 lg:p-9"
    >
      <div className="mb-7 flex flex-wrap items-center justify-between gap-3 border-b border-[#00FF66]/15 pb-5">
        <div>
          <p className={`text-xs font-semibold uppercase tracking-[0.2em] ${labelColor}`}>
            {referralSource !== 'Direct'
              ? `Priority Partner Intake · ${referralSource}`
              : 'Direct Quotation & Scoping Intake'}
          </p>
          <p className="mt-1 text-sm text-[#94A3B8]">
            Delivered straight to{' '}
            <span className="text-[#F8FAFC]">{TARGET_EMAIL}</span> with optional instant
            WhatsApp handoff.
          </p>
        </div>
        <span className="rounded-md border border-[#00FF66]/25 bg-[#0D1612] px-3 py-1 text-xs font-medium text-[#94A3B8] tabular-nums">
          Source: <strong className={isCyan ? 'text-[#00E5FF]' : 'text-[#00FF66]'}>{referralSource}</strong>
        </span>
      </div>

      <div className="space-y-6">
        {/* 1. Company / Client Name */}
        <div>
          <label
            htmlFor="vbc-client-name"
            className={`mb-2 block text-xs font-semibold uppercase tracking-[0.14em] ${labelColor}`}
          >
            1. Company / Client Name <span className="text-[#F8FAFC]">*</span>
          </label>
          <div className="relative">
            <User className={`pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 ${iconAccent}`} />
            <input
              ref={nameInputRef}
              id="vbc-client-name"
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
              }}
              placeholder="e.g. Jordan Blake · Harbor Roofing LLC"
              className={`vbc-input w-full rounded-xl py-3.5 pl-11 pr-4 text-sm text-[#F8FAFC] placeholder-[#64748B] ${
                errors.name ? '!border-amber-400/80' : ''
              }`}
              autoComplete="name"
            />
          </div>
          {errors.name && (
            <p className="mt-1.5 flex items-center gap-1.5 text-xs text-amber-300">
              <AlertCircle className="h-3.5 w-3.5 shrink-0" />
              {errors.name}
            </p>
          )}
        </div>

        {/* 2 & 3. Business Email + Phone/WhatsApp */}
        <div className="grid gap-6 sm:grid-cols-2">
          <div>
            <label
              htmlFor="vbc-client-email"
              className={`mb-2 block text-xs font-semibold uppercase tracking-[0.14em] ${labelColor}`}
            >
              2. Client Business Email <span className="text-[#F8FAFC]">*</span>
            </label>
            <div className="relative">
              <Mail className={`pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 ${iconAccent}`} />
              <input
                ref={emailInputRef}
                id="vbc-client-email"
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }));
                }}
                placeholder="name@company.com"
                className={`vbc-input w-full rounded-xl py-3.5 pl-11 pr-4 text-sm text-[#F8FAFC] placeholder-[#64748B] ${
                  errors.email ? '!border-amber-400/80' : ''
                }`}
                autoComplete="email"
              />
            </div>
            <p className="mt-1.5 text-xs text-[#94A3B8]">
              Required for sending formal project quotation
            </p>
            {errors.email && (
              <p className="mt-1 flex items-center gap-1.5 text-xs text-amber-300">
                <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                {errors.email}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="vbc-client-phone"
              className={`mb-2 block text-xs font-semibold uppercase tracking-[0.14em] ${labelColor}`}
            >
              3. Phone / WhatsApp Number <span className="text-[#F8FAFC]">*</span>
            </label>
            <div className="relative">
              <Phone className={`pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 ${iconAccent}`} />
              <input
                ref={phoneInputRef}
                id="vbc-client-phone"
                type="tel"
                value={phone}
                onChange={(e) => {
                  setPhone(e.target.value);
                  if (errors.phone) setErrors((prev) => ({ ...prev, phone: undefined }));
                }}
                placeholder="+1 (703) 555-0194 or +92 ..."
                className={`vbc-input w-full rounded-xl py-3.5 pl-11 pr-4 text-sm text-[#F8FAFC] placeholder-[#64748B] ${
                  errors.phone ? '!border-amber-400/80' : ''
                }`}
                autoComplete="tel"
              />
            </div>
            <p className="mt-1.5 text-xs text-[#94A3B8]">
              Used for direct instant messaging follow-ups
            </p>
            {errors.phone && (
              <p className="mt-1 flex items-center gap-1.5 text-xs text-amber-300">
                <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                {errors.phone}
              </p>
            )}
          </div>
        </div>

        {/* 4. Requested Capability Core / Services */}
        <div>
          <span
            className={`mb-2.5 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] ${labelColor}`}
          >
            <Layers className="h-3.5 w-3.5" />
            4. Requested Capability Core / Services <span className="text-[#F8FAFC]">*</span>
          </span>
          <div className="grid gap-2.5 sm:grid-cols-2">
            {SERVICE_OPTIONS.map((service) => {
              const selected = services.includes(service);
              return (
                <label
                  key={service}
                  className={`flex min-h-[46px] cursor-pointer items-center gap-3 rounded-xl border px-3.5 py-2.5 text-sm transition-colors ${
                    selected
                      ? checkboxActive
                      : 'border-[#00FF66]/20 bg-[#0D1612] text-[#94A3B8] hover:border-[#00FF66]/45 hover:text-[#F8FAFC]'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={selected}
                    onChange={() => toggleService(service)}
                    className="sr-only"
                  />
                  <span
                    className={`flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded border transition-colors ${
                      selected
                        ? isCyan
                          ? 'border-[#00E5FF] bg-[#00E5FF] text-[#030706]'
                          : 'border-[#00FF66] bg-[#00FF66] text-[#030706]'
                        : 'border-[#64748B] bg-transparent'
                    }`}
                  >
                    {selected && <Check className="h-3 w-3 stroke-[3]" />}
                  </span>
                  <span className="leading-snug">{service}</span>
                </label>
              );
            })}
          </div>
          {errors.services && (
            <p className="mt-1.5 flex items-center gap-1.5 text-xs text-amber-300">
              <AlertCircle className="h-3.5 w-3.5 shrink-0" />
              {errors.services}
            </p>
          )}
        </div>

        {/* 5 & 6. Budget Spectrum + Multi-Business Toggle */}
        <div className="grid gap-5 sm:grid-cols-2 sm:items-end">
          <div>
            <label
              htmlFor="vbc-budget"
              className={`mb-2 block text-xs font-semibold uppercase tracking-[0.14em] ${labelColor}`}
            >
              5. B2B Budget Spectrum Core
            </label>
            <div className="relative">
              <DollarSign className={`pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 ${iconAccent}`} />
              <select
                id="vbc-budget"
                value={budget}
                onChange={(e) => setBudget(e.target.value)}
                className="vbc-input w-full appearance-none rounded-xl py-3.5 pl-11 pr-9 text-sm text-[#F8FAFC]"
              >
                {BUDGET_OPTIONS.map((option) => (
                  <option key={option} value={option} className="bg-[#080F0C] text-[#F8FAFC]">
                    {option}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <label className="flex min-h-[50px] cursor-pointer items-center gap-3 rounded-xl border border-[#00FF66]/25 bg-[#0D1612] px-4 py-3 transition-colors hover:border-[#00FF66]/55">
            <input
              type="checkbox"
              checked={multiBusiness}
              onChange={(e) => setMultiBusiness(e.target.checked)}
              className="sr-only"
            />
            <span
              className={`flex h-5 w-5 shrink-0 items-center justify-center rounded border transition-colors ${
                multiBusiness
                  ? 'border-[#00FF66] bg-[#00FF66] text-[#030706]'
                  : 'border-[#64748B] bg-transparent'
              }`}
            >
              {multiBusiness && <Check className="h-3.5 w-3.5 stroke-[3]" />}
            </span>
            <span className="min-w-0">
              <span className="flex items-center gap-1.5 text-sm font-medium text-[#F8FAFC]">
                <Building2 className="h-3.5 w-3.5 text-[#00FF66]" />
                6. Multi-Business Deal Toggle
              </span>
              <span className="block text-xs text-[#94A3B8]">
                Request bulk pricing across multiple sites or brands
              </span>
            </span>
          </label>
        </div>

        {/* 7. Tell Us About Your Project & Goals */}
        <div>
          <div className="mb-2 flex items-center justify-between gap-2">
            <label
              htmlFor="vbc-brief"
              className={`text-xs font-semibold uppercase tracking-[0.14em] ${labelColor}`}
            >
              7. Tell Us About Your Project &amp; Goals <span className="text-[#F8FAFC]">*</span>
            </label>
            <span className="text-xs text-[#94A3B8] tabular-nums">
              {brief.trim().length} chars
            </span>
          </div>
          <textarea
            id="vbc-brief"
            rows={4}
            value={brief}
            onChange={(e) => {
              setBrief(e.target.value);
              if (briefHint && e.target.value.trim().length >= 10) {
                setBriefHint(false);
              }
            }}
            placeholder="Share your target launch date, existing site URL, key goals, or any integrations you need..."
            className={`vbc-input w-full rounded-xl px-4 py-3.5 text-sm leading-relaxed text-[#F8FAFC] placeholder-[#64748B] ${
              briefHint ? '!border-amber-400/75' : ''
            }`}
          />
          {briefHint && (
            <p className="mt-1.5 flex items-center gap-1.5 text-xs text-amber-300">
              <AlertCircle className="h-3.5 w-3.5 shrink-0" />
              Adding a few more details helps us prepare a sharper quotation — your inquiry still sends immediately.
            </p>
          )}
        </div>

        {/* Submit button — ALWAYS active and clickable (NEVER disabled) */}
        <div className="flex flex-col gap-3 pt-2 sm:flex-row sm:items-center sm:justify-between">
          <button
            type="submit"
            className="vbc-btn-primary inline-flex min-h-[52px] w-full items-center justify-center gap-2.5 rounded-xl px-8 text-sm font-bold uppercase tracking-[0.14em] sm:w-auto"
          >
            <Send className="h-4 w-4" />
            <span>{isSubmitting ? 'Sending Inquiry...' : 'SEND MESSAGE ->'}</span>
          </button>
          <p className="text-xs text-[#94A3B8]">
            Zero spam. Direct reply from senior engineering &amp; scoping leads.
          </p>
        </div>
      </div>
    </form>
  );
};
