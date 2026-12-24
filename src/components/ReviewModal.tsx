import React, { useState } from 'react';
import { Star, X } from 'lucide-react';
import { SERVICE_OPTIONS } from '../data/siteData';
import { createReview } from '../services/backend';
import { ClientReview } from '../types';

interface ReviewModalProps {
  open: boolean;
  onClose: () => void;
  onReviewAdded: (review: ClientReview) => void;
}

const RATING_LABELS: Record<number, string> = {
  1: 'Needs improvement',
  2: 'Below expectations',
  3: 'Met expectations',
  4: 'Very satisfied',
  5: 'Outstanding delivery',
};

export const ReviewModal: React.FC<ReviewModalProps> = ({
  open,
  onClose,
  onReviewAdded,
}) => {
  const [clientName, setClientName] = useState('');
  const [company, setCompany] = useState('');
  const [email, setEmail] = useState('');
  const [serviceType, setServiceType] = useState<string>(SERVICE_OPTIONS[0]);
  const [rating, setRating] = useState<number>(5);
  const [hoverRating, setHoverRating] = useState<number>(0);
  const [feedback, setFeedback] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (!open) return null;

  const activeStars = hoverRating || rating;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    if (!clientName.trim() || !company.trim()) {
      setErrorMsg('Please include both your name and company or project name.');
      return;
    }
    if (!emailRegex.test(email.trim())) {
      setErrorMsg('Please enter a valid business email address.');
      return;
    }
    if (feedback.trim().length < 10) {
      setErrorMsg('Please write at least a short sentence about your experience.');
      return;
    }

    setSubmitting(true);
    try {
      const saved = await createReview({
        clientName: clientName.trim(),
        company: company.trim(),
        email: email.trim(),
        serviceType,
        rating,
        feedback: feedback.trim(),
      });
      onReviewAdded(saved);
      setClientName('');
      setCompany('');
      setEmail('');
      setRating(5);
      setFeedback('');
      onClose();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-[#030706]/85 no-print"
      role="dialog"
      aria-modal="true"
      aria-labelledby="review-modal-title"
      onClick={onClose}
    >
      <div
        className="vbc-panel w-full max-w-lg rounded-2xl p-6 sm:p-8 shadow-2xl max-h-[92vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-[rgba(0,255,102,0.16)] pb-4">
          <div>
            <h2 id="review-modal-title" className="font-display text-2xl font-bold text-[#F8FAFC]">
              Leave a client review
            </h2>
            <p className="mt-1 text-sm text-[#94A3B8]">
              Share how our team performed. Verified reviews update our live CSAT score immediately.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 inline-flex items-center justify-center rounded-lg text-[#94A3B8] hover:text-[#F8FAFC] hover:bg-white/5 cursor-pointer shrink-0"
            aria-label="Close review modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="block space-y-1.5">
              <span className="text-sm font-medium text-[#E2E8F0]">Your name *</span>
              <input
                type="text"
                value={clientName}
                onChange={(e) => setClientName(e.target.value)}
                placeholder="Jordan Bennett"
                className="vbc-input w-full rounded-lg px-3.5 py-2.5 text-sm"
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-sm font-medium text-[#E2E8F0]">Company or project *</span>
              <input
                type="text"
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                placeholder="Harbor Contracting LLC"
                className="vbc-input w-full rounded-lg px-3.5 py-2.5 text-sm"
              />
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="block space-y-1.5">
              <span className="text-sm font-medium text-[#E2E8F0]">Business email *</span>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@company.com"
                className="vbc-input w-full rounded-lg px-3.5 py-2.5 text-sm"
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-sm font-medium text-[#E2E8F0]">Service delivered</span>
              <select
                value={serviceType}
                onChange={(e) => setServiceType(e.target.value)}
                className="vbc-input w-full rounded-lg px-3.5 py-2.5 text-sm"
              >
                {SERVICE_OPTIONS.map((opt) => (
                  <option key={opt} value={opt} className="bg-[#080F0C] text-[#F8FAFC]">
                    {opt}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="space-y-2">
            <span className="block text-sm font-medium text-[#E2E8F0]">Your rating *</span>
            <div className="flex items-center gap-3 flex-wrap">
              <div className="flex items-center gap-1" onMouseLeave={() => setHoverRating(0)}>
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onMouseEnter={() => setHoverRating(star)}
                    onClick={() => setRating(star)}
                    className="p-1 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#00FF66] rounded"
                    aria-label={`Rate ${star} out of 5 stars`}
                  >
                    <Star
                      className={`w-7 h-7 transition-colors ${
                        star <= activeStars
                          ? 'text-[#FACC15] fill-[#FACC15]'
                          : 'text-[#334155]'
                      }`}
                    />
                  </button>
                ))}
              </div>
              <span className="text-sm text-[#00FF66] font-medium">
                {RATING_LABELS[activeStars]}
              </span>
            </div>
          </div>

          <label className="block space-y-1.5">
            <span className="text-sm font-medium text-[#E2E8F0]">Review feedback *</span>
            <textarea
              rows={4}
              value={feedback}
              onChange={(e) => setFeedback(e.target.value)}
              placeholder="What did we build together, and how was the experience?"
              className="vbc-input w-full rounded-lg px-3.5 py-2.5 text-sm resize-y"
            />
          </label>

          {errorMsg && (
            <p className="text-sm text-[#FBBF24]" role="alert">
              {errorMsg}
            </p>
          )}

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-lg text-sm font-medium text-[#CBD5E1] hover:text-[#F8FAFC] hover:bg-white/5 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="vbc-btn-primary px-6 py-2.5 rounded-lg text-sm cursor-pointer"
            >
              {submitting ? 'Publishing...' : 'Publish review'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
