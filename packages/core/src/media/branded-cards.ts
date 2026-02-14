import satori from 'satori';
import { Resvg } from '@resvg/resvg-js';
import sharp from 'sharp';
import { readFileSync, existsSync } from 'node:fs';
import { ContentFormat } from '../types.js';
import type { ClientProfile, ContentSuite } from '../types.js';
import type { MediaAsset } from './types.js';
import { CARD_DIMENSIONS } from './types.js';
import {
  blogCardTemplate,
  linkedInCardTemplate,
  twitterCardTemplate,
  instagramCardTemplate,
  emailBannerTemplate,
  ogCardTemplate,
} from './templates.js';
import { ensureFonts } from '../utils/font-manager.js';

function extractHeadline(content: string): string {
  const lines = content.split('\n');
  for (const line of lines) {
    const trimmed = line.trim();
    if (trimmed.startsWith('# ')) return trimmed.replace(/^#\s+/, '');
    if (trimmed.startsWith('SUBJECT:')) return trimmed.replace('SUBJECT:', '').trim();
    if (trimmed.startsWith('TITLE:')) return trimmed.replace('TITLE:', '').trim();
  }
  // Fallback: first non-empty line
  const first = lines.find(l => l.trim().length > 0);
  return first?.trim().slice(0, 100) || 'Untitled';
}

function extractHook(content: string): string {
  const lines = content.split('\n').filter(l => l.trim() && !l.startsWith('#'));
  const hook = lines[0]?.trim() || '';
  return hook.length > 120 ? hook.slice(0, 117) + '...' : hook;
}

function extractEmailSubject(content: string): string {
  const match = content.match(/SUBJECT:\s*(.+)/);
  return match?.[1]?.trim() || extractHeadline(content);
}

function getCardText(format: ContentFormat, content: string): string {
  switch (format) {
    case ContentFormat.BLOG:
    case ContentFormat.SEO:
      return extractHeadline(content);
    case ContentFormat.EMAIL:
      return extractEmailSubject(content);
    case ContentFormat.LINKEDIN:
    case ContentFormat.TWITTER:
    case ContentFormat.INSTAGRAM:
      return extractHook(content);
  }
}

function getTemplate(format: ContentFormat, text: string, brandName: string, profile: ClientProfile) {
  const brand = profile.brand;
  switch (format) {
    case ContentFormat.BLOG:
      return blogCardTemplate(text, brandName, brand);
    case ContentFormat.LINKEDIN:
      return linkedInCardTemplate(text, brandName, brand);
    case ContentFormat.TWITTER:
      return twitterCardTemplate(text, brandName, brand);
    case ContentFormat.INSTAGRAM:
      return instagramCardTemplate(text, brandName, brand);
    case ContentFormat.EMAIL:
      return emailBannerTemplate(text, brandName, brand);
    case ContentFormat.SEO:
      return ogCardTemplate(text, brandName, brand);
  }
}

const CARD_FILENAMES: Record<ContentFormat, string> = {
  [ContentFormat.BLOG]: 'blog-card.png',
  [ContentFormat.LINKEDIN]: 'linkedin-card.png',
  [ContentFormat.TWITTER]: 'twitter-card.png',
  [ContentFormat.INSTAGRAM]: 'instagram-card.png',
  [ContentFormat.EMAIL]: 'email-banner.png',
  [ContentFormat.SEO]: 'og-image.png',
};

export async function generateBrandedCards(
  suite: ContentSuite,
  profile: ClientProfile,
): Promise<MediaAsset[]> {
  const defaultFonts = await ensureFonts();
  const fontConfig: Array<{ name: string; data: Buffer; weight: 400 | 700; style: 'normal' }> = [];

  // Load custom heading font or fall back to Inter
  const headingName = profile.brand?.fonts?.heading || 'Inter';
  if (profile.brand?.fonts?.headingFile && existsSync(profile.brand.fonts.headingFile)) {
    const customFont = readFileSync(profile.brand.fonts.headingFile);
    fontConfig.push({ name: headingName, data: customFont, weight: 700, style: 'normal' });
  } else {
    fontConfig.push({ name: 'Inter', data: defaultFonts.bold, weight: 700, style: 'normal' });
  }

  // Load custom body font or fall back to Inter
  const bodyName = profile.brand?.fonts?.body || 'Inter';
  if (profile.brand?.fonts?.bodyFile && existsSync(profile.brand.fonts.bodyFile)) {
    const customFont = readFileSync(profile.brand.fonts.bodyFile);
    fontConfig.push({ name: bodyName, data: customFont, weight: 400, style: 'normal' });
  } else {
    fontConfig.push({ name: 'Inter', data: defaultFonts.regular, weight: 400, style: 'normal' });
  }

  const assets: MediaAsset[] = [];

  for (const piece of suite.pieces) {
    const dims = CARD_DIMENSIONS[piece.format];
    const text = getCardText(piece.format, piece.content);
    const template = getTemplate(piece.format, text, profile.name, profile);

    const svg = await satori(template as any, {
      width: dims.width,
      height: dims.height,
      fonts: fontConfig,
    });

    const resvg = new Resvg(svg, {
      fitTo: { mode: 'width', value: dims.width },
    });
    let pngBuffer: Buffer = Buffer.from(resvg.render().asPng()) as Buffer;

    // Composite logo if available
    if (profile.brand?.logo && existsSync(profile.brand.logo)) {
      try {
        const logoBuffer = readFileSync(profile.brand.logo);
        const maxLogoHeight = piece.format === ContentFormat.EMAIL ? 40 : 80;
        const resizedLogo = await sharp(logoBuffer)
          .resize({ height: maxLogoHeight, fit: 'inside' })
          .ensureAlpha(0.85)
          .toBuffer();

        const logoMeta = await sharp(resizedLogo).metadata();
        const logoWidth = logoMeta.width || maxLogoHeight;
        const logoHeight = logoMeta.height || maxLogoHeight;

        pngBuffer = await sharp(pngBuffer)
          .composite([{
            input: resizedLogo,
            left: dims.width - logoWidth - 30,
            top: dims.height - logoHeight - 30,
          }])
          .png()
          .toBuffer();
      } catch {
        // Skip logo compositing on error
      }
    }

    assets.push({
      type: 'card',
      format: piece.format,
      filename: CARD_FILENAMES[piece.format],
      width: dims.width,
      height: dims.height,
      buffer: pngBuffer,
    });
  }

  return assets;
}
