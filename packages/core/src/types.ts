import type { BrandConfig, MediaAsset } from './media/types.js';
import type { Logger } from './utils/logger.js';

export type { BrandConfig } from './media/types.js';

export enum ContentFormat {
  BLOG = 'blog',
  LINKEDIN = 'linkedin',
  TWITTER = 'twitter',
  INSTAGRAM = 'instagram',
  EMAIL = 'email',
  SEO = 'seo',
}

export const ALL_FORMATS = Object.values(ContentFormat);

export interface PlatformConfig {
  hashtags: number;
  maxLength: number;
}

export interface ClientProfile {
  name: string;
  industry: string;
  brandVoice: {
    tone: string;
    style: string;
    personality: string;
  };
  audience: {
    primary: string;
    demographics?: string;
  };
  guidelines: {
    dos: string[];
    donts: string[];
  };
  platforms: {
    linkedin?: PlatformConfig;
    twitter?: PlatformConfig;
    instagram?: PlatformConfig;
  };
  contentDefaults: {
    blogWordCount: number;
    includeEmoji: boolean;
    hashtagStyle: string;
  };
  brand?: BrandConfig;
}

export interface Brief {
  topic: string;
  angle?: string;
  keywords?: string[];
  notes?: string;
  targetFormats?: ContentFormat[];
}

export interface ResearchContext {
  keyPoints: string[];
  angles: string[];
  industryContext: string;
  competitorAngles: string[];
  trendHooks: string[];
}

export interface ContentPiece {
  format: ContentFormat;
  title: string;
  content: string;
  metadata?: Record<string, string>;
  media?: MediaAsset[];
}

export interface ContentSuite {
  topic: string;
  profile: string;
  generatedAt: string;
  research?: ResearchContext;
  pieces: ContentPiece[];
  media?: MediaAsset[];
}

export interface RunOptions {
  brief: Brief;
  profilePath: string;
  provider: string;
  model?: string;
  outputDir: string;
  noResearch: boolean;
  formats?: ContentFormat[];
  noMedia: boolean;
  aiImages: boolean;
  imageProvider?: string;
}

export interface EngineOptions extends RunOptions {
  logger?: Logger;
  profile?: ClientProfile;
  skipFileOutput?: boolean;
  apiKey?: string;
}
