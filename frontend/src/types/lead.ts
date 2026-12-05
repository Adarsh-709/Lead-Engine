export type SectorId =
  | 'saas'
  | 'fintech'
  | 'healthcare'
  | 'ai-robotics'
  | 'ecommerce'
  | 'real-estate'
  | 'hospitality'
  | 'cleantech';

export type LeadTier = 'HOT' | 'WARM' | 'COLD';

export type LeadStage = 'Discovery' | 'Enrichment' | 'Scoring' | 'AI Pitch';

export interface SectorInfo {
  id: SectorId;
  label: string;
  description: string;
  accentColor: string;
  glowColor: string;
  iconName: string;
}

export interface WorldLocation {
  id: string;
  city: string;
  country: string;
  region: string;
  lat: number;
  lng: number;
  timezone: string;
}

export interface Lead {
  id: string;
  name: string;
  sector: SectorId;
  city: string;
  country: string;
  lat: number;
  lng: number;
  website: string;
  email: string;
  phone: string;
  score: number;
  tier: LeadTier;
  stage: LeadStage;
  techStack: string[];
  aiPitch: string;
  employeeCount: number;
}

export interface SearchQuery {
  sector?: SectorId | 'all' | string;
  location?: string;
  tier?: LeadTier | 'all';
  stage?: LeadStage | 'all';
  minScore?: number;
}
