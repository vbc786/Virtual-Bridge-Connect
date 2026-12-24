export type LeadStatus = 'New' | 'Contacted' | 'Proposal Sent' | 'Closed';

export interface LeadRecord {
  id: string;
  name: string;
  email: string;
  phone: string;
  services: string[];
  budget: string;
  multiBusiness: boolean;
  brief: string;
  referralSource: string;
  status: LeadStatus;
  createdAt: string;
  updatedAt?: string;
}

export type ReviewStatus = 'Approved' | 'Pending' | 'Hidden';

export interface ClientReview {
  id: string;
  clientName: string;
  company: string;
  email: string;
  serviceType: string;
  rating: number;
  feedback: string;
  status: ReviewStatus;
  createdAt: string;
}

export type RouteView =
  | 'home'
  | 'services'
  | 'stacks'
  | 'mobility'
  | 'integration'
  | 'marketing'
  | 'contact'
  | 'partner'
  | 'admin';

export interface RouteState {
  view: RouteView;
  partnerSlug: string;
  partnerDisplayName: string;
}

export interface CoreService {
  id: string;
  title: string;
  summary: string;
  deliverables: string[];
  typicalTimeline: string;
  startingScope: string;
  featured?: boolean;
}

export interface StackEntry {
  id: string;
  name: string;
  category: 'Frontend' | 'Backend & Cloud' | 'CMS & Commerce' | 'AI & Automation';
  description: string;
  strengths: string[];
}

export interface MobilityItem {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  capabilities: string[];
}

export interface TopologyNode {
  id: string;
  label: string;
  layer: string;
  x: number;
  y: number;
  summary: string;
  technologies: string[];
  outcome: string;
}

export interface GrowthFramework {
  id: string;
  title: string;
  channel: string;
  description: string;
  tactics: string[];
  outcome: string;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export interface ToastNotice {
  id: string;
  message: string;
  tone: 'emerald' | 'cyan' | 'amber';
}
