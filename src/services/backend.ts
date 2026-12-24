import emailjs from '@emailjs/browser';
import { getApp, getApps, initializeApp } from 'firebase/app';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getFirestore,
  onSnapshot,
  serverTimestamp,
  updateDoc,
  Firestore,
} from 'firebase/firestore';
import {
  DEFAULT_LEADS,
  DEFAULT_REVIEWS,
  TARGET_EMAIL,
  WHATSAPP_NUMBER,
} from '../data/siteData';
import {
  ClientReview,
  LeadRecord,
  LeadStatus,
  ReviewStatus,
  RouteState,
  RouteView,
} from '../types';

// User-provided Firebase client configuration for Virtual Bridge Connect
const FIREBASE_CONFIG = {
  apiKey: 'AIzaSyD-I2kIM2NsZB-3F5xdaN1d2didUQNrOfc',
  authDomain: 'virtual-bridge-connect.firebaseapp.com',
  projectId: 'virtual-bridge-connect',
  storageBucket: 'virtual-bridge-connect.firebasestorage.app',
  messagingSenderId: '476621311085',
  appId: '1:476621311085:web:75a023d76444a4d633c364',
};

const LOCAL_LEADS_KEY = 'vbc_leads_v3';
const LOCAL_REVIEWS_KEY = 'vbc_reviews_v3';

// EmailJS optional configuration (reads Vite env vars if set; gracefully falls back to FormSubmit AJAX)
const EMAILJS_SERVICE_ID = import.meta.env.VITE_EMAILJS_SERVICE_ID || 'service_vbc';
const EMAILJS_TEMPLATE_ID = import.meta.env.VITE_EMAILJS_TEMPLATE_ID || 'template_vbc';
const EMAILJS_PUBLIC_KEY = import.meta.env.VITE_EMAILJS_PUBLIC_KEY || '';

let firestoreDb: Firestore | null = null;
try {
  const app = getApps().length === 0 ? initializeApp(FIREBASE_CONFIG) : getApp();
  firestoreDb = getFirestore(app);
} catch (err) {
  console.warn('Firestore initialization unavailable, using local storage:', err);
}

export function getSafeTimestampString(ts: unknown): string {
  if (!ts) return new Date().toISOString();
  if (typeof ts === 'string') return ts;
  if (typeof ts === 'object' && ts !== null) {
    const maybeTs = ts as { toDate?: () => Date; seconds?: number };
    if (typeof maybeTs.toDate === 'function') {
      try {
        return maybeTs.toDate().toISOString();
      } catch {
        // fall through
      }
    }
    if (typeof maybeTs.seconds === 'number') {
      return new Date(maybeTs.seconds * 1000).toISOString();
    }
  }
  if (ts instanceof Date) return ts.toISOString();
  const parsed = new Date(String(ts));
  return Number.isNaN(parsed.getTime()) ? new Date().toISOString() : parsed.toISOString();
}

function readLocal<T>(key: string, fallback: T[]): T[] {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) {
      window.localStorage.setItem(key, JSON.stringify(fallback));
      return fallback;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
}

function writeLocal<T>(key: string, items: T[]): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(items));
  } catch {
    // ignore storage quota errors
  }
}

// ==================================================
// UNIVERSAL DYNAMIC PARTNER HASH ROUTING
// ==================================================
const SYSTEM_HASH_MAP: Record<string, RouteView> = {
  '': 'home',
  home: 'home',
  services: 'services',
  capabilities: 'services',
  stacks: 'stacks',
  mobility: 'mobility',
  integration: 'integration',
  marketing: 'marketing',
  growth: 'marketing',
  contact: 'contact',
  intake: 'contact',
  admin: 'admin',
};

export function formatPartnerName(slug: string): string {
  return slug
    .replace(/[^a-zA-Z0-9\s_-]/g, '')
    .split(/[-_\s]+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1).toLowerCase())
    .join(' ');
}

export function slugifyPartnerName(name: string): string {
  return name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9\s_-]/g, '')
    .replace(/[\s]+/g, '_')
    .replace(/_+/g, '_')
    .replace(/^_|_$/g, '');
}

export function parseHashRoute(hashValue: string): RouteState {
  const cleaned = (hashValue || '').replace(/^#\/?/, '').trim();
  const normalized = cleaned.toLowerCase();

  if (normalized in SYSTEM_HASH_MAP) {
    return {
      view: SYSTEM_HASH_MAP[normalized],
      partnerSlug: '',
      partnerDisplayName: '',
    };
  }

  // Any other hash dynamically becomes a co-branded Partner Terminal route
  const display = formatPartnerName(cleaned);
  return {
    view: 'partner',
    partnerSlug: slugifyPartnerName(cleaned),
    partnerDisplayName: display || 'Partner',
  };
}

export function syncRobotsMeta(isPrivateRoute: boolean): void {
  let meta = document.querySelector<HTMLMetaElement>('meta[name="robots"]');
  if (!meta) {
    meta = document.createElement('meta');
    meta.name = 'robots';
    document.head.appendChild(meta);
  }
  meta.content = isPrivateRoute ? 'noindex, nofollow' : 'index, follow';
}

// ==================================================
// WHATSAPP & EMAIL DISPATCH PIPELINE
// ==================================================
export function buildWhatsAppUrl(lead: Omit<LeadRecord, 'id' | 'createdAt' | 'status'>): string {
  const servicesLine = lead.services.length > 0 ? lead.services.join(', ') : 'General Inquiry';
  const lines = [
    '*New Project Inquiry - Virtual Bridge Connect*',
    `Client / Company: ${lead.name}`,
    `Business Email: ${lead.email}`,
    `Phone / WhatsApp: ${lead.phone}`,
    `Services: ${servicesLine}`,
    `Budget Tier: ${lead.budget}`,
    `Multi-Business Bundle: ${lead.multiBusiness ? 'Yes' : 'No'}`,
    `Referral Source: ${lead.referralSource || 'Direct'}`,
    '',
    `Project Notes:`,
    lead.brief || 'Requested direct consultation.',
  ];
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(lines.join('\n'))}`;
}

export function buildMailtoUrl(lead: Omit<LeadRecord, 'id' | 'createdAt' | 'status'>): string {
  const subject = `VBC Inquiry: ${lead.name} (${lead.referralSource || 'Direct'})`;
  const body = [
    `Company / Client Name: ${lead.name}`,
    `Business Email: ${lead.email}`,
    `Phone / WhatsApp: ${lead.phone}`,
    `Requested Services: ${lead.services.join(', ') || 'General Inquiry'}`,
    `Budget Tier: ${lead.budget}`,
    `Multi-Business Bundle: ${lead.multiBusiness ? 'Yes' : 'No'}`,
    `Referral Source: ${lead.referralSource || 'Direct'}`,
    '',
    `Project Brief & Goals:`,
    lead.brief || 'Requested direct consultation.',
  ].join('\n');
  return `mailto:${TARGET_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

async function triggerFormSubmitAjax(lead: LeadRecord): Promise<boolean> {
  try {
    const response = await fetch(`https://formsubmit.co/ajax/${TARGET_EMAIL}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        _subject: `VBC Project Inquiry from ${lead.name} [${lead.referralSource}]`,
        _template: 'table',
        _captcha: 'false',
        target_email: TARGET_EMAIL,
        client_name: lead.name,
        business_email: lead.email,
        phone_whatsapp: lead.phone,
        services_requested: lead.services.join(', ') || 'General Inquiry',
        budget_tier: lead.budget,
        multi_business_bundle: lead.multiBusiness ? 'Yes' : 'No',
        referral_source: lead.referralSource,
        project_brief: lead.brief,
      }),
    });
    return response.ok;
  } catch {
    return false;
  }
}

export async function dispatchEmailBackground(lead: LeadRecord): Promise<'emailjs' | 'formsubmit' | 'queued'> {
  if (EMAILJS_PUBLIC_KEY) {
    try {
      await emailjs.send(
        EMAILJS_SERVICE_ID,
        EMAILJS_TEMPLATE_ID,
        {
          to_email: TARGET_EMAIL,
          from_name: lead.name,
          from_email: lead.email,
          phone: lead.phone,
          services: lead.services.join(', ') || 'General Inquiry',
          budget: lead.budget,
          multi_business: lead.multiBusiness ? 'Yes' : 'No',
          referral_source: lead.referralSource,
          brief: lead.brief,
        },
        { publicKey: EMAILJS_PUBLIC_KEY }
      );
      return 'emailjs';
    } catch {
      // Fall through to FormSubmit AJAX fallback
    }
  }

  const ok = await triggerFormSubmitAjax(lead);
  return ok ? 'formsubmit' : 'queued';
}

// ==================================================
// LEADS CRUD (FIRESTORE + LOCAL STORAGE FALLBACK)
// ==================================================
function normalizeLead(id: string, data: Record<string, unknown>): LeadRecord {
  const rawServices = data.services ?? data.service ?? data.selectedTags;
  let services: string[] = [];
  if (Array.isArray(rawServices)) {
    services = rawServices.map(String);
  } else if (typeof rawServices === 'string' && rawServices.trim()) {
    services = rawServices
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
  }

  const rawStatus = String(data.status || 'New');
  let status: LeadStatus = 'New';
  if (rawStatus === 'Contacted' || rawStatus === 'analyzing') status = 'Contacted';
  else if (rawStatus === 'Proposal Sent' || rawStatus === 'scheduled' || rawStatus === 'In Progress')
    status = 'Proposal Sent';
  else if (rawStatus === 'Closed' || rawStatus === 'Converted' || rawStatus === 'archived')
    status = 'Closed';

  return {
    id,
    name: String(data.name || 'Unnamed Inquiry'),
    email: String(data.email || ''),
    phone: String(data.phone || 'Not provided'),
    services,
    budget: String(data.budget || 'Custom scope'),
    multiBusiness: Boolean(
      data.multiBusiness === true ||
        data.multi_business_bundle === 'Yes' ||
        data.multi_business_bundle === true
    ),
    brief: String(data.brief || data.projectDescription || ''),
    referralSource: String(data.referralSource || data.referral_source || data.source || 'Direct'),
    status,
    createdAt: getSafeTimestampString(data.createdAt ?? data.timestamp),
    updatedAt: data.updatedAt ? getSafeTimestampString(data.updatedAt) : undefined,
  };
}

export function subscribeToLeads(onUpdate: (leads: LeadRecord[]) => void): () => void {
  const localSeeded = readLocal<LeadRecord>(LOCAL_LEADS_KEY, DEFAULT_LEADS);
  onUpdate(
    [...localSeeded].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    )
  );

  if (!firestoreDb) return () => {};

  const unsubscribe = onSnapshot(
    collection(firestoreDb, 'leads'),
    (snapshot) => {
      const remote: LeadRecord[] = [];
      snapshot.forEach((docSnap) => {
        remote.push(normalizeLead(docSnap.id, docSnap.data() as Record<string, unknown>));
      });
      if (remote.length > 0) {
        const local = readLocal<LeadRecord>(LOCAL_LEADS_KEY, DEFAULT_LEADS);
        const byId = new Map<string, LeadRecord>();
        local.forEach((l) => byId.set(l.id, l));
        remote.forEach((r) => byId.set(r.id, r));
        const merged = Array.from(byId.values()).sort(
          (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
        onUpdate(merged);
      }
    },
    (err) => {
      console.warn('Firestore leads listener unavailable, staying on local registry:', err.message);
    }
  );

  return unsubscribe;
}

export async function createLead(
  input: Omit<LeadRecord, 'id' | 'createdAt' | 'status'>
): Promise<{ lead: LeadRecord; savedToCloud: boolean; dispatchChannel: 'emailjs' | 'formsubmit' | 'queued' }> {
  const nowIso = new Date().toISOString();
  const localId = `vbc-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

  const lead: LeadRecord = {
    ...input,
    id: localId,
    status: 'New',
    createdAt: nowIso,
  };

  // Persist locally immediately so UI and offline history stay in sync
  const current = readLocal<LeadRecord>(LOCAL_LEADS_KEY, DEFAULT_LEADS);
  writeLocal(LOCAL_LEADS_KEY, [lead, ...current]);

  // Persist to Cloud Firestore asynchronously
  let savedToCloud = false;
  if (firestoreDb) {
    try {
      const docRef = await addDoc(collection(firestoreDb, 'leads'), {
        name: lead.name,
        email: lead.email,
        phone: lead.phone,
        service: lead.services.join(', '),
        services: lead.services,
        budget: lead.budget,
        multi_business_bundle: lead.multiBusiness ? 'Yes' : 'No',
        multiBusiness: lead.multiBusiness,
        brief: lead.brief,
        source: lead.referralSource,
        referral_source: lead.referralSource,
        referralSource: lead.referralSource,
        status: lead.status,
        timestamp: nowIso,
        createdAt: serverTimestamp(),
      });
      lead.id = docRef.id;
      savedToCloud = true;
    } catch (err) {
      console.warn('Cloud Firestore lead write skipped, kept in local registry:', err);
    }
  }

  // Trigger non-blocking EmailJS + FormSubmit fallback
  const dispatchChannel = await dispatchEmailBackground(lead);
  return { lead, savedToCloud, dispatchChannel };
}

export async function changeLeadStatus(id: string, status: LeadStatus): Promise<void> {
  const current = readLocal<LeadRecord>(LOCAL_LEADS_KEY, DEFAULT_LEADS);
  writeLocal(
    LOCAL_LEADS_KEY,
    current.map((l) => (l.id === id ? { ...l, status, updatedAt: new Date().toISOString() } : l))
  );

  if (firestoreDb && !id.startsWith('vbc-seed-') && !id.startsWith('vbc-17')) {
    try {
      await updateDoc(doc(firestoreDb, 'leads', id), {
        status,
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      console.warn('Cloud status update failed, updated locally:', err);
    }
  }
}

export async function removeLead(id: string): Promise<void> {
  const current = readLocal<LeadRecord>(LOCAL_LEADS_KEY, DEFAULT_LEADS);
  writeLocal(
    LOCAL_LEADS_KEY,
    current.filter((l) => l.id !== id)
  );

  if (firestoreDb && !id.startsWith('vbc-seed-') && !id.startsWith('vbc-17')) {
    try {
      await deleteDoc(doc(firestoreDb, 'leads', id));
    } catch (err) {
      console.warn('Cloud lead delete failed, removed locally:', err);
    }
  }
}

// ==================================================
// REVIEWS CRUD (FIRESTORE + LOCAL STORAGE FALLBACK)
// ==================================================
function normalizeReview(id: string, data: Record<string, unknown>): ClientReview {
  const rawStatus = String(data.status || 'Approved');
  const status: ReviewStatus =
    rawStatus === 'Pending' || rawStatus === 'Hidden' ? rawStatus : 'Approved';
  const rawRating = Number(data.rating);
  const rating = Number.isFinite(rawRating) ? Math.min(5, Math.max(1, Math.round(rawRating))) : 5;

  return {
    id,
    clientName: String(data.clientName || 'Verified Client'),
    company: String(data.company || data.companyProject || 'Partner Organization'),
    email: String(data.email || ''),
    serviceType: String(data.serviceType || 'Engineering & Design'),
    rating,
    feedback: String(data.feedback || ''),
    status,
    createdAt: getSafeTimestampString(data.createdAt ?? data.timestamp),
  };
}

export function subscribeToReviews(onUpdate: (reviews: ClientReview[]) => void): () => void {
  const local = readLocal<ClientReview>(LOCAL_REVIEWS_KEY, DEFAULT_REVIEWS);
  onUpdate(
    [...local].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    )
  );

  if (!firestoreDb) return () => {};

  const unsubscribe = onSnapshot(
    collection(firestoreDb, 'reviews'),
    (snapshot) => {
      const remote: ClientReview[] = [];
      snapshot.forEach((docSnap) => {
        remote.push(normalizeReview(docSnap.id, docSnap.data() as Record<string, unknown>));
      });
      if (remote.length > 0) {
        const localItems = readLocal<ClientReview>(LOCAL_REVIEWS_KEY, DEFAULT_REVIEWS);
        const byId = new Map<string, ClientReview>();
        localItems.forEach((r) => byId.set(r.id, r));
        remote.forEach((r) => byId.set(r.id, r));
        const merged = Array.from(byId.values()).sort(
          (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
        onUpdate(merged);
      }
    },
    (err) => {
      console.warn('Firestore reviews listener unavailable, using local reviews:', err.message);
    }
  );

  return unsubscribe;
}

export async function createReview(
  input: Omit<ClientReview, 'id' | 'createdAt' | 'status'>
): Promise<ClientReview> {
  const nowIso = new Date().toISOString();
  const review: ClientReview = {
    ...input,
    id: `rev-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    status: 'Approved',
    createdAt: nowIso,
  };

  const current = readLocal<ClientReview>(LOCAL_REVIEWS_KEY, DEFAULT_REVIEWS);
  writeLocal(LOCAL_REVIEWS_KEY, [review, ...current]);

  if (firestoreDb) {
    try {
      const docRef = await addDoc(collection(firestoreDb, 'reviews'), {
        clientName: review.clientName,
        company: review.company,
        companyProject: review.company,
        email: review.email,
        serviceType: review.serviceType,
        rating: review.rating,
        feedback: review.feedback,
        status: review.status,
        createdAt: serverTimestamp(),
      });
      review.id = docRef.id;
    } catch (err) {
      console.warn('Cloud review write skipped, persisted locally:', err);
    }
  }

  return review;
}

export async function changeReviewStatus(id: string, status: ReviewStatus): Promise<void> {
  const current = readLocal<ClientReview>(LOCAL_REVIEWS_KEY, DEFAULT_REVIEWS);
  writeLocal(
    LOCAL_REVIEWS_KEY,
    current.map((r) => (r.id === id ? { ...r, status } : r))
  );

  if (firestoreDb && !id.startsWith('rev-seed-') && !id.startsWith('rev-17')) {
    try {
      await updateDoc(doc(firestoreDb, 'reviews', id), { status });
    } catch (err) {
      console.warn('Cloud review moderation skipped, updated locally:', err);
    }
  }
}

export async function removeReview(id: string): Promise<void> {
  const current = readLocal<ClientReview>(LOCAL_REVIEWS_KEY, DEFAULT_REVIEWS);
  writeLocal(
    LOCAL_REVIEWS_KEY,
    current.filter((r) => r.id !== id)
  );

  if (firestoreDb && !id.startsWith('rev-seed-') && !id.startsWith('rev-17')) {
    try {
      await deleteDoc(doc(firestoreDb, 'reviews', id));
    } catch (err) {
      console.warn('Cloud review delete skipped, removed locally:', err);
    }
  }
}
