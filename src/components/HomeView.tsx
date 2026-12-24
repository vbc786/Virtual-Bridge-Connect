import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, Minus, Plus, Star } from 'lucide-react';
import { CORE_SERVICES, FAQ_ITEMS } from '../data/siteData';
import { ClientReview, RouteView } from '../types';
import { BridgeHero3D } from './BridgeHero3D';

interface HomeViewProps {
  reviews: ClientReview[];
  averageRating: number;
  onNavigate: (view: RouteView, preselectedService?: string) => void;
  onOpenReviewModal: () => void;
}

export const HomeView: React.FC<HomeViewProps> = ({
  reviews,
  averageRating,
  onNavigate,
  onOpenReviewModal,
}) => {
  const [openFaqId, setOpenFaqId] = useState<string>(FAQ_ITEMS[0].id);
  const corridorRef = useRef<HTMLDivElement | null>(null);
  const farPlaneRef = useRef<HTMLDivElement | null>(null);
  const midPlaneRef = useRef<HTMLDivElement | null>(null);
  const nearPlaneRef = useRef<HTMLDivElement | null>(null);
  const reviewsRef = useRef<HTMLElement | null>(null);

  const approvedReviews = reviews.filter((r) => r.status === 'Approved');

  // Lightweight 2.5D multi-plane scroll parallax on the Reston ↔ Lahore Delivery Corridor
  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    let rafId = 0;
    const updateParallax = () => {
      rafId = 0;
      const section = corridorRef.current;
      if (!section) return;
      const rect = section.getBoundingClientRect();
      const vh = window.innerHeight || 800;
      // Normalized progress (-1 to 1) as the corridor travels through viewport
      const progress = Math.max(-1, Math.min(1, (vh * 0.5 - (rect.top + rect.height * 0.5)) / (vh * 0.9)));

      if (farPlaneRef.current) {
        farPlaneRef.current.style.transform = `translate3d(${progress * -22}px, ${progress * 18}px, 0)`;
      }
      if (midPlaneRef.current) {
        midPlaneRef.current.style.transform = `translate3d(0, ${progress * -28}px, 0)`;
      }
      if (nearPlaneRef.current) {
        nearPlaneRef.current.style.transform = `translate3d(${progress * 18}px, ${progress * -42}px, 0)`;
      }
    };

    const onScroll = () => {
      if (!rafId) rafId = window.requestAnimationFrame(updateParallax);
    };

    updateParallax();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  const scrollToReviews = () => {
    reviewsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="w-full">
      {/* Full-bleed real-time 3D WebGL Arch Bridge hero */}
      <BridgeHero3D
        averageRating={averageRating}
        reviewCount={approvedReviews.length}
        onNavigate={onNavigate}
        onScrollToReviews={scrollToReviews}
      />

      {/* Interactive 2.5D Multi-Plane Scroll-Parallax Delivery Corridor */}
      <section
        ref={corridorRef}
        className="relative overflow-hidden py-24 sm:py-32 bg-[#040907] border-t border-[rgba(0,255,102,0.14)]"
        aria-label="Reston and Lahore global delivery corridor"
      >
        {/* Far Depth Plane: procedural coordinate arc field */}
        <div
          ref={farPlaneRef}
          className="pointer-events-none absolute inset-0 vbc-grid-pattern opacity-80"
          aria-hidden="true"
        >
          <svg
            viewBox="0 0 1200 420"
            className="w-full h-full object-cover opacity-55"
            fill="none"
            preserveAspectRatio="xMidYMid slice"
          >
            <path
              d="M 120 330 Q 600 40 1080 330"
              stroke="#00FF66"
              strokeOpacity="0.45"
              strokeWidth="2"
              strokeDasharray="6 8"
            />
            <path
              d="M 180 350 Q 600 120 1020 350"
              stroke="#00E5FF"
              strokeOpacity="0.35"
              strokeWidth="1.5"
            />
            <circle cx="120" cy="330" r="9" fill="#030706" stroke="#00FF66" strokeWidth="3" />
            <circle cx="600" cy="185" r="7" fill="#030706" stroke="#00E5FF" strokeWidth="2.5" />
            <circle cx="1080" cy="330" r="9" fill="#030706" stroke="#00E5FF" strokeWidth="3" />
          </svg>
        </div>

        <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-8">
          <div className="max-w-3xl">
            <h2 className="font-display font-bold text-[#F8FAFC] tracking-[-0.025em] leading-[1.08] text-[clamp(2rem,3.6vw,3.1rem)] [text-wrap:balance]">
              US strategy connected directly to senior engineering
            </h2>
            <p className="mt-4 text-base text-[#94A3B8] leading-relaxed max-w-2xl">
              Your project never gets tossed over a fence. Scoping, client updates, and design approvals
              align with Eastern Time from Reston, Virginia while implementation moves fast through our
              operations team in Lahore, Pakistan.
            </p>
          </div>

          {/* Mid and Near parallax planes */}
          <div className="mt-14 grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            <div
              ref={midPlaneRef}
              className="lg:col-span-7 vbc-panel rounded-2xl p-8 sm:p-10 flex flex-col justify-between gap-8"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                <div>
                  <h3 className="font-display text-lg font-semibold text-[#00FF66]">
                    Reston, Virginia
                  </h3>
                  <p className="mt-2 text-sm text-[#CBD5E1] leading-relaxed">
                    Strategic node for North American discovery calls, scope alignment, commercial
                    proposals, and partner referral relationships.
                  </p>
                  <p className="mt-4 text-xs text-[#94A3B8] tabular-nums">
                    Mon–Fri · 8:00 AM – 6:00 PM EST
                  </p>
                </div>

                <div className="sm:border-l sm:border-[rgba(0,255,102,0.16)] sm:pl-8">
                  <h3 className="font-display text-lg font-semibold text-[#00E5FF]">
                    Lahore, Pakistan
                  </h3>
                  <p className="mt-2 text-sm text-[#CBD5E1] leading-relaxed">
                    Engineering and design operations executing full-stack builds, SEO rollouts,
                    automated pipelines, QA, and direct WhatsApp coordination.
                  </p>
                  <p className="mt-4 text-xs text-[#94A3B8] tabular-nums">
                    Mon–Sat · Overlapping US coverage
                  </p>
                </div>
              </div>

              <div className="border-t border-[rgba(0,255,102,0.14)] pt-6 grid grid-cols-3 gap-4 tabular-nums">
                <div>
                  <p className="font-display text-2xl sm:text-3xl font-bold text-[#F8FAFC]">2–5 wk</p>
                  <p className="mt-1 text-xs text-[#94A3B8]">Typical web launch</p>
                </div>
                <div>
                  <p className="font-display text-2xl sm:text-3xl font-bold text-[#F8FAFC]">100%</p>
                  <p className="mt-1 text-xs text-[#94A3B8]">Code &amp; IP ownership</p>
                </div>
                <div>
                  <p className="font-display text-2xl sm:text-3xl font-bold text-[#F8FAFC]">
                    {averageRating.toFixed(1)}/5
                  </p>
                  <p className="mt-1 text-xs text-[#94A3B8]">Verified CSAT rating</p>
                </div>
              </div>
            </div>

            <div
              ref={nearPlaneRef}
              className="lg:col-span-5 flex flex-col justify-center gap-6 px-2 lg:px-6"
            >
              <div className="border-b border-[rgba(0,255,102,0.18)] pb-5">
                <h3 className="font-display text-lg font-semibold text-[#F8FAFC]">
                  Clear milestone checkpoints
                </h3>
                <p className="mt-1.5 text-sm text-[#94A3B8] leading-relaxed">
                  Review live staging previews before production release so every detail matches your
                  business workflow.
                </p>
              </div>
              <div className="border-b border-[rgba(0,255,102,0.18)] pb-5">
                <h3 className="font-display text-lg font-semibold text-[#F8FAFC]">
                  Direct operator communication
                </h3>
                <p className="mt-1.5 text-sm text-[#94A3B8] leading-relaxed">
                  Every inquiry routes straight to Gmail and WhatsApp for quick quotes without getting
                  lost in support ticket queues.
                </p>
              </div>
              <div>
                <h3 className="font-display text-lg font-semibold text-[#F8FAFC]">
                  Built for multi-site owners
                </h3>
                <p className="mt-1.5 text-sm text-[#94A3B8] leading-relaxed">
                  Custom bulk bundles for home-service groups, franchises, and founders managing
                  several brands under one roof.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Asymmetric Capabilities Showcase */}
      <section className="py-24 sm:py-28 bg-[#030706] border-t border-[rgba(0,255,102,0.12)]">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="max-w-2xl">
              <h2 className="font-display font-bold text-[#F8FAFC] tracking-[-0.025em] text-[clamp(2rem,3.4vw,2.9rem)] leading-[1.08] [text-wrap:balance]">
                Five core practices under one roof
              </h2>
              <p className="mt-3 text-base text-[#94A3B8] leading-relaxed">
                From the first landing page and brand kit to full-stack SaaS software and ongoing
                search growth.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('services')}
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#00FF66] hover:text-[#33FF85] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>View full capability index</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {/* Asymmetric bento grid: 2 wide marquee capabilities + 3 focused columns */}
          <div className="mt-12 grid grid-cols-1 md:grid-cols-6 gap-6">
            {CORE_SERVICES.map((service, index) => {
              const isWide = index < 2;
              return (
                <article
                  key={service.id}
                  className={`${
                    isWide ? 'md:col-span-3' : 'md:col-span-2'
                  } vbc-panel rounded-2xl p-7 sm:p-8 flex flex-col justify-between gap-6 hover:border-[rgba(0,255,102,0.45)] transition-colors duration-200`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-4 text-xs text-[#94A3B8] tabular-nums">
                      <span>{service.typicalTimeline}</span>
                    </div>
                    <h3 className="mt-3 font-display text-xl font-semibold text-[#F8FAFC] leading-snug">
                      {service.title}
                    </h3>
                    <p className="mt-3 text-sm text-[#94A3B8] leading-relaxed">
                      {service.summary}
                    </p>
                    <ul className="mt-5 space-y-2 text-sm text-[#CBD5E1]">
                      {service.deliverables.slice(0, isWide ? 4 : 3).map((item) => (
                        <li key={item} className="flex items-start gap-2.5">
                          <span
                            className="mt-2 w-1.5 h-1.5 rounded-full bg-[#00FF66] shrink-0"
                            aria-hidden="true"
                          />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="pt-4 border-t border-[rgba(0,255,102,0.12)] flex items-center justify-between gap-3">
                    <span className="text-xs text-[#94A3B8] truncate">{service.startingScope}</span>
                    <button
                      type="button"
                      onClick={() => onNavigate('contact', service.title)}
                      className="inline-flex items-center gap-1.5 text-sm font-medium text-[#00FF66] hover:text-[#33FF85] whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <span>Request quote</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Live Client CSAT & Testimonial Grid */}
      <section
        ref={reviewsRef}
        id="reviews"
        className="py-24 sm:py-28 bg-[#050B08] border-t border-[rgba(0,255,102,0.14)]"
      >
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div>
              <h2 className="font-display font-bold text-[#F8FAFC] tracking-[-0.025em] text-[clamp(2rem,3.4vw,2.9rem)] leading-[1.08]">
                Verified client feedback
              </h2>
              <div className="mt-3 flex items-center gap-3 flex-wrap text-sm text-[#CBD5E1] tabular-nums">
                <span className="inline-flex items-center gap-1 text-[#FACC15]">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <Star
                      key={n}
                      className={`w-4 h-4 ${
                        n <= Math.round(averageRating) ? 'fill-current' : 'text-[#334155]'
                      }`}
                    />
                  ))}
                </span>
                <span className="font-semibold text-[#F8FAFC]">
                  {averageRating.toFixed(1)} / 5.0 CSAT
                </span>
                <span className="text-[#475569]" aria-hidden="true">·</span>
                <span className="text-[#94A3B8]">
                  Based on {approvedReviews.length} verified client reviews
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={onOpenReviewModal}
              className="vbc-btn-primary px-6 py-3 rounded-lg text-sm whitespace-nowrap shrink-0 cursor-pointer self-start md:self-auto"
            >
              Leave a Client Review
            </button>
          </div>

          <div className="mt-12 grid grid-cols-1 md:grid-cols-2 gap-6">
            {approvedReviews.length === 0 ? (
              <div className="md:col-span-2 vbc-panel rounded-2xl p-10 text-center text-sm text-[#94A3B8]">
                No approved reviews yet. Be the first client to share feedback.
              </div>
            ) : (
              approvedReviews.map((review) => {
                const dateLabel = new Date(review.createdAt).toLocaleDateString('en-US', {
                  month: 'short',
                  day: 'numeric',
                  year: 'numeric',
                });
                return (
                  <article
                    key={review.id}
                    className="vbc-panel rounded-2xl p-7 flex flex-col justify-between gap-6"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex items-center gap-0.5 text-[#FACC15]" aria-label={`${review.rating} out of 5 stars`}>
                          {[1, 2, 3, 4, 5].map((star) => (
                            <Star
                              key={star}
                              className={`w-4 h-4 ${
                                star <= review.rating ? 'fill-current' : 'text-[#334155]'
                              }`}
                            />
                          ))}
                        </div>
                        <span className="text-xs text-[#00FF66] font-medium whitespace-nowrap">
                          Verified client
                        </span>
                      </div>
                      <blockquote className="mt-4 text-[15px] text-[#E2E8F0] leading-relaxed">
                        &ldquo;{review.feedback}&rdquo;
                      </blockquote>
                    </div>

                    <div className="pt-4 border-t border-[rgba(0,255,102,0.12)] flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                      <div>
                        <p className="text-sm font-semibold text-[#F8FAFC]">{review.clientName}</p>
                        <p className="text-xs text-[#94A3B8]">
                          {review.company} · {review.serviceType}
                        </p>
                      </div>
                      <span className="text-xs text-[#64748B] tabular-nums">{dateLabel}</span>
                    </div>
                  </article>
                );
              })
            )}
          </div>
        </div>
      </section>

      {/* Collapsible FAQ Accordion */}
      <section className="py-24 sm:py-28 bg-[#030706] border-t border-[rgba(0,255,102,0.12)]">
        <div className="mx-auto max-w-4xl px-5 sm:px-8">
          <h2 className="font-display font-bold text-[#F8FAFC] tracking-[-0.025em] text-[clamp(2rem,3.4vw,2.75rem)] leading-[1.08]">
            Common questions
          </h2>
          <p className="mt-3 text-base text-[#94A3B8]">
            Straight answers on timelines, ownership, revisions, and multi-site pricing.
          </p>

          <div className="mt-10 divide-y divide-[rgba(0,255,102,0.18)] border-y border-[rgba(0,255,102,0.18)]">
            {FAQ_ITEMS.map((item) => {
              const isOpen = openFaqId === item.id;
              return (
                <div key={item.id}>
                  <button
                    type="button"
                    onClick={() => setOpenFaqId(isOpen ? '' : item.id)}
                    aria-expanded={isOpen}
                    className="w-full py-6 flex items-center justify-between gap-6 text-left cursor-pointer group focus-visible:outline-2 focus-visible:outline-[#00FF66]"
                  >
                    <span className="font-display text-lg font-medium text-[#F8FAFC] group-hover:text-[#00FF66] transition-colors">
                      {item.question}
                    </span>
                    <span className="text-[#00FF66] shrink-0" aria-hidden="true">
                      {isOpen ? <Minus className="w-5 h-5" /> : <Plus className="w-5 h-5" />}
                    </span>
                  </button>
                  <div className="vbc-accordion-body" data-open={isOpen}>
                    <div className="vbc-accordion-inner">
                      <p className="pb-6 text-[15px] text-[#94A3B8] leading-relaxed max-w-3xl">
                        {item.answer}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Closing CTA Band */}
      <section className="py-24 bg-[#050C09] border-t border-[rgba(0,255,102,0.16)]">
        <div className="mx-auto max-w-5xl px-5 sm:px-8 text-center">
          <h2 className="font-display font-bold text-[#F8FAFC] tracking-[-0.03em] text-[clamp(2.1rem,4.4vw,3.6rem)] leading-[1.04] [text-wrap:balance]">
            Ready for a direct engineering quote?
          </h2>
          <p className="mt-4 max-w-xl mx-auto text-base text-[#94A3B8] leading-relaxed">
            Send your project scope once. We log it, email our technical team directly, and open a
            ready-to-send WhatsApp line with zero runaround.
          </p>
          <div className="mt-8">
            <button
              type="button"
              onClick={() => onNavigate('contact')}
              className="vbc-btn-primary inline-flex items-center gap-2 px-8 py-4 rounded-lg text-sm cursor-pointer"
            >
              <span>Start a Project Inquiry</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
