import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Code2,
  Info,
  KeyRound,
  Lock,
  Mail,
  MessageSquare,
  X,
} from 'lucide-react';
import { AdminConsole } from './components/AdminConsole';
import { BrandLogo } from './components/BrandLogo';
import { HomeView } from './components/HomeView';
import { Navbar } from './components/Navbar';
import { ReviewModal } from './components/ReviewModal';
import {
  ContactView,
  IntegrationView,
  MarketingView,
  MobilityView,
  PartnerTerminalView,
  ServicesView,
  StacksView,
} from './components/SectionViews';
import { TARGET_EMAIL, WHATSAPP_DISPLAY, WHATSAPP_NUMBER } from './data/siteData';
import {
  parseHashRoute,
  subscribeToLeads,
  subscribeToReviews,
  syncRobotsMeta,
} from './services/backend';
import { ClientReview, LeadRecord, RouteState, RouteView, ToastNotice } from './types';

const ADMIN_PASSCODE = '6400';

export default function App() {
  const [route, setRoute] = useState<RouteState>(() =>
    typeof window !== 'undefined'
      ? parseHashRoute(window.location.hash)
      : { view: 'home', partnerSlug: '', partnerDisplayName: '' }
  );
  const [preselectedService, setPreselectedService] = useState<string | undefined>(undefined);

  const [leads, setLeads] = useState<LeadRecord[]>([]);
  const [reviews, setReviews] = useState<ClientReview[]>([]);
  const [reviewModalOpen, setReviewModalOpen] = useState(false);

  const [isAdminUnlocked, setIsAdminUnlocked] = useState(false);
  const [passcodeModalOpen, setPasscodeModalOpen] = useState(false);
  const [passcodeInput, setPasscodeInput] = useState('');
  const [passcodeError, setPasscodeError] = useState('');
  const passcodeInputRef = useRef<HTMLInputElement>(null);

  const [toasts, setToasts] = useState<ToastNotice[]>([]);

  const notify = useCallback(
    (message: string, tone: ToastNotice['tone'] = 'emerald') => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev.slice(-3), { id, message, tone }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((item) => item.id !== id));
      }, 5200);
    },
    []
  );

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  // Sync live Firestore + localStorage fallback streams
  useEffect(() => {
    const unsubLeads = subscribeToLeads(setLeads);
    const unsubReviews = subscribeToReviews(setReviews);
    return () => {
      unsubLeads();
      unsubReviews();
    };
  }, []);

  // Hash route listener & robots meta hygiene
  useEffect(() => {
    const handleHashChange = () => {
      const next = parseHashRoute(window.location.hash);
      setRoute(next);
      if (next.view === 'admin' && !isAdminUnlocked) {
        setPasscodeModalOpen(true);
      }
      window.scrollTo({ top: 0, behavior: 'auto' });
    };

    window.addEventListener('hashchange', handleHashChange);
    handleHashChange();
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, [isAdminUnlocked]);

  useEffect(() => {
    syncRobotsMeta(route.view === 'partner' || route.view === 'admin');
  }, [route.view]);

  useEffect(() => {
    if (passcodeModalOpen) {
      window.setTimeout(() => passcodeInputRef.current?.focus(), 60);
    }
  }, [passcodeModalOpen]);

  const navigate = useCallback((view: RouteView, serviceName?: string) => {
    setPreselectedService(serviceName);
    const nextHash = view === 'home' ? '#home' : `#${view}`;
    if (window.location.hash !== nextHash) {
      window.location.hash = nextHash;
    } else {
      setRoute(parseHashRoute(nextHash));
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  const previewPartnerRoute = useCallback((slug: string) => {
    const clean = slug.trim() || 'partner';
    window.location.hash = `#${clean}`;
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const openAdminAccess = () => {
    if (isAdminUnlocked) {
      navigate('admin');
      return;
    }
    setPasscodeInput('');
    setPasscodeError('');
    setPasscodeModalOpen(true);
  };

  const handlePasscodeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (passcodeInput.trim() === ADMIN_PASSCODE) {
      setIsAdminUnlocked(true);
      setPasscodeModalOpen(false);
      setPasscodeInput('');
      setPasscodeError('');
      window.location.hash = '#admin';
      notify('Operations Console unlocked.', 'emerald');
      return;
    }
    setPasscodeError('Incorrect passcode. Please try again.');
    passcodeInputRef.current?.select();
  };

  const handleAdminLogout = () => {
    setIsAdminUnlocked(false);
    navigate('home');
    notify('Operations Console locked.', 'cyan');
  };

  const approvedReviews = useMemo(
    () => reviews.filter((r) => r.status === 'Approved'),
    [reviews]
  );

  const averageRating = useMemo(() => {
    if (approvedReviews.length === 0) return 4.9;
    const total = approvedReviews.reduce((sum, r) => sum + r.rating, 0);
    return Number((total / approvedReviews.length).toFixed(1));
  }, [approvedReviews]);

  const handleReviewAdded = useCallback(
    (review: ClientReview) => {
      setReviews((prev) =>
        prev.some((item) => item.id === review.id) ? prev : [review, ...prev]
      );
      notify('Thank you — your review is now live on our CSAT feed.', 'emerald');
    },
    [notify]
  );

  const handleLeadSubmitted = useCallback((lead: LeadRecord) => {
    setLeads((prev) => (prev.some((item) => item.id === lead.id) ? prev : [lead, ...prev]));
  }, []);

  return (
    <div className="min-h-screen bg-[#030706] text-[#F8FAFC] flex flex-col">
      <Navbar activeView={route.view} onNavigate={(view) => navigate(view)} />

      <main className="flex-1">
        {route.view === 'home' && (
          <HomeView
            reviews={reviews}
            averageRating={averageRating}
            onNavigate={navigate}
            onOpenReviewModal={() => setReviewModalOpen(true)}
          />
        )}

        {route.view === 'services' && <ServicesView onNavigate={navigate} />}
        {route.view === 'stacks' && <StacksView onNavigate={navigate} />}
        {route.view === 'mobility' && <MobilityView onNavigate={navigate} />}
        {route.view === 'integration' && <IntegrationView onNavigate={navigate} />}
        {route.view === 'marketing' && <MarketingView onNavigate={navigate} />}

        {route.view === 'contact' && (
          <ContactView
            preselectedService={preselectedService}
            onSubmitted={handleLeadSubmitted}
            onNotify={notify}
          />
        )}

        {route.view === 'partner' && (
          <PartnerTerminalView
            partnerDisplayName={route.partnerDisplayName}
            onSubmitted={handleLeadSubmitted}
            onNotify={notify}
          />
        )}

        {route.view === 'admin' &&
          (isAdminUnlocked ? (
            <AdminConsole
              leads={leads}
              reviews={reviews}
              averageRating={averageRating}
              onLogout={handleAdminLogout}
              onPreviewPartner={previewPartnerRoute}
              onNotify={notify}
            />
          ) : (
            <div className="flex min-h-[75vh] items-center justify-center px-5 pt-28 pb-16">
              <div className="vbc-panel max-w-md rounded-2xl p-8 text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border border-[#00FF66]/35 bg-[#00FF66]/10 text-[#00FF66]">
                  <Lock className="h-5 w-5" />
                </div>
                <h1 className="mt-4 font-display text-2xl font-bold text-[#F8FAFC]">
                  Protected Operations Console
                </h1>
                <p className="mt-2 text-sm text-[#94A3B8]">
                  Enter your operations passcode to inspect leads, analytics, and partner links.
                </p>
                <div className="mt-6 flex justify-center gap-3">
                  <button
                    type="button"
                    onClick={openAdminAccess}
                    className="vbc-btn-primary inline-flex min-h-[44px] items-center gap-2 rounded-xl px-6 text-sm font-semibold"
                  >
                    <KeyRound className="h-4 w-4" />
                    Enter Passcode
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate('home')}
                    className="min-h-[44px] rounded-xl border border-white/15 px-5 text-sm font-medium text-[#CBD5E1] hover:text-[#F8FAFC]"
                  >
                    Return Home
                  </button>
                </div>
              </div>
            </div>
          ))}
      </main>

      {/* Quiet Global Footer with Hidden </> Operations Console Trigger */}
      <footer className="no-print border-t border-[rgba(0,255,102,0.14)] bg-[#040806]">
        <div className="mx-auto max-w-7xl px-5 py-12 sm:px-8">
          <div className="grid gap-10 md:grid-cols-12 md:items-start">
            <div className="md:col-span-5">
              <BrandLogo variant="footer" onClick={() => navigate('home')} />
              <p className="mt-4 max-w-sm text-sm leading-relaxed text-[#94A3B8]">
                Custom web platforms, full-stack software engineering, SEO growth systems, and
                brand design delivered between Reston, VA and Lahore, Pakistan.
              </p>
            </div>

            <div className="md:col-span-4">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#94A3B8]">
                Navigation
              </p>
              <div className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2.5 text-sm">
                {(
                  [
                    ['services', 'Services'],
                    ['stacks', 'Tech Stacks'],
                    ['mobility', 'Mobility & ERP'],
                    ['integration', 'Integration'],
                    ['marketing', 'Growth & SEO'],
                    ['contact', 'Contact Us'],
                  ] as Array<[RouteView, string]>
                ).map(([view, label]) => (
                  <button
                    key={view}
                    type="button"
                    onClick={() => navigate(view)}
                    className="text-left text-[#CBD5E1] transition-colors hover:text-[#00FF66]"
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <div className="md:col-span-3">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#94A3B8]">
                Direct Dispatch
              </p>
              <div className="mt-3 space-y-2.5 text-sm text-[#CBD5E1]">
                <a
                  href={`mailto:${TARGET_EMAIL}`}
                  className="flex items-center gap-2 transition-colors hover:text-[#00FF66]"
                >
                  <Mail className="h-4 w-4 shrink-0 text-[#00FF66]" />
                  <span className="break-all text-xs">{TARGET_EMAIL}</span>
                </a>
                <a
                  href={`https://wa.me/${WHATSAPP_NUMBER}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 transition-colors hover:text-[#00FF66]"
                >
                  <MessageSquare className="h-4 w-4 shrink-0 text-[#00FF66]" />
                  <span className="text-xs tabular-nums">{WHATSAPP_DISPLAY}</span>
                </a>
              </div>
            </div>
          </div>

          <div className="mt-10 flex flex-col gap-3 border-t border-[rgba(0,255,102,0.12)] pt-6 text-xs text-[#64748B] sm:flex-row sm:items-center sm:justify-between">
            <p>&copy; {new Date().getFullYear()} Virtual Bridge Connect. All rights reserved.</p>
            <div className="flex items-center gap-2.5">
              <span>Strategic Node: Reston, VA | Operations: Lahore, Pakistan</span>
              <button
                type="button"
                onClick={openAdminAccess}
                title="Operations Console"
                aria-label="Open operations console"
                className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-white/10 text-[#64748B] transition-colors hover:border-[#00FF66]/45 hover:text-[#00FF66]"
              >
                <Code2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      </footer>

      {/* Client Review Modal */}
      <ReviewModal
        open={reviewModalOpen}
        onClose={() => setReviewModalOpen(false)}
        onReviewAdded={handleReviewAdded}
      />

      {/* Hidden Operations Console Passcode Modal */}
      {passcodeModalOpen && (
        <div
          className="no-print fixed inset-0 z-[75] flex items-center justify-center bg-black/80 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="passcode-modal-title"
          onClick={() => setPasscodeModalOpen(false)}
        >
          <div
            className="vbc-panel w-full max-w-sm rounded-2xl p-6 sm:p-7"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#00FF66]">
                  Restricted Access
                </p>
                <h2
                  id="passcode-modal-title"
                  className="mt-1 font-display text-xl font-bold text-[#F8FAFC]"
                >
                  Operations Console
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setPasscodeModalOpen(false)}
                aria-label="Close passcode dialog"
                className="rounded-lg p-1.5 text-[#94A3B8] hover:text-[#F8FAFC]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handlePasscodeSubmit} className="mt-5 space-y-4">
              <div>
                <label
                  htmlFor="vbc-admin-passcode"
                  className="mb-1.5 block text-xs font-medium text-[#CBD5E1]"
                >
                  Enter 4-digit passcode
                </label>
                <input
                  ref={passcodeInputRef}
                  id="vbc-admin-passcode"
                  type="password"
                  inputMode="numeric"
                  value={passcodeInput}
                  onChange={(e) => {
                    setPasscodeInput(e.target.value);
                    if (passcodeError) setPasscodeError('');
                  }}
                  placeholder="••••"
                  className="vbc-input w-full rounded-xl px-4 py-3 text-center text-lg tracking-[0.35em] tabular-nums"
                />
                {passcodeError && (
                  <p className="mt-1.5 text-xs text-amber-300" role="alert">
                    {passcodeError}
                  </p>
                )}
              </div>

              <button
                type="submit"
                className="vbc-btn-primary inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl text-sm font-bold"
              >
                <Lock className="h-4 w-4" />
                Unlock Console
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Non-Blocking Toast Notifications */}
      <div
        className="no-print pointer-events-none fixed bottom-5 right-5 z-[80] flex max-w-sm flex-col gap-2.5"
        aria-live="polite"
      >
        {toasts.map((toast) => {
          const borderColor =
            toast.tone === 'amber'
              ? 'border-amber-400/60 text-amber-200'
              : toast.tone === 'cyan'
              ? 'border-[#00E5FF]/55 text-[#E0F2FE]'
              : 'border-[#00FF66]/60 text-[#ECFDF5]';
          const Icon =
            toast.tone === 'amber'
              ? AlertCircle
              : toast.tone === 'cyan'
              ? Info
              : CheckCircle2;
          return (
            <div
              key={toast.id}
              className={`pointer-events-auto flex items-start gap-3 rounded-xl border bg-[#080F0C]/95 px-4 py-3 text-xs leading-relaxed shadow-2xl ${borderColor}`}
            >
              <Icon className="mt-0.5 h-4 w-4 shrink-0" />
              <span className="flex-1">{toast.message}</span>
              <button
                type="button"
                onClick={() => dismissToast(toast.id)}
                aria-label="Dismiss notification"
                className="text-[#94A3B8] hover:text-[#F8FAFC]"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
