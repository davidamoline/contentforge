import type { ContentFormat } from '../types.js';

export interface BrandConfig {
  logo?: string;
  colors: {
    primary: string;
    secondary: string;
    accent: string;
    text: string;
    background: string;
  };
  fonts?: {
    heading?: string;      // Font family name (for reference/AI prompts)
    body?: string;         // Font family name (for reference/AI prompts)
    headingFile?: string;  // Path to heading TTF/OTF (relative to brands/{profile}/)
    bodyFile?: string;     // Path to body TTF/OTF (relative to brands/{profile}/)
  };
  visual: {
    style: string;
    mood: string;
    photography?: string;
    avoid?: string;
  };
}

export interface MediaAsset {
  type: 'card' | 'ai-image' | 'prompt';
  format: ContentFormat;
  filename: string;
  width: number;
  height: number;
  buffer?: Buffer;
  prompt?: string;
}

export interface ImageProvider {
  name: string;
  generateImage(prompt: string, options: ImageOptions): Promise<Buffer>;
}

export interface ImageOptions {
  width: number;
  height: number;
  style?: string;
}

export type ImageProviderName = 'openai' | 'google';

export const CARD_DIMENSIONS: Record<ContentFormat, { width: number; height: number }> = {
  blog: { width: 1200, height: 630 },
  linkedin: { width: 1200, height: 627 },
  twitter: { width: 1200, height: 675 },
  instagram: { width: 1080, height: 1080 },
  email: { width: 600, height: 200 },
  seo: { width: 1200, height: 630 },
};
