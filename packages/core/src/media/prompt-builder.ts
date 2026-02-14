import { ContentFormat } from '../types.js';
import type { ClientProfile, ContentSuite } from '../types.js';
import type { MediaAsset } from './types.js';
import { CARD_DIMENSIONS } from './types.js';

const PLATFORM_GUIDANCE: Record<ContentFormat, string> = {
  [ContentFormat.BLOG]:
    'Wide hero image. Editorial/conceptual style. No text overlaid on the image. Should work as a social share preview.',
  [ContentFormat.LINKEDIN]:
    'Professional business context. Aspirational but authentic. Clean composition suitable for a LinkedIn feed.',
  [ContentFormat.TWITTER]:
    'Eye-catching and bold. Simple composition that reads well at small sizes. High contrast.',
  [ContentFormat.INSTAGRAM]:
    'Square format. Visually striking and scroll-stopping. Vivid colors, strong subject focus.',
  [ContentFormat.EMAIL]:
    'Narrow banner format. Clean, subtle, brand-aligned. Works as a newsletter header.',
  [ContentFormat.SEO]:
    'Clear subject matter. Professional. Must work at small thumbnail sizes for social sharing previews.',
};

function extractTopicSummary(content: string): string {
  // Take the first meaningful line (skip empty lines and headers)
  const lines = content.split('\n').filter(l => l.trim() && !l.startsWith('#'));
  return lines[0]?.slice(0, 200) || '';
}

export function buildImagePrompts(
  suite: ContentSuite,
  profile: ClientProfile,
): MediaAsset[] {
  const brand = profile.brand;
  const visualStyle = brand?.visual?.style || 'modern and clean';
  const mood = brand?.visual?.mood || 'professional';
  const photography = brand?.visual?.photography || '';
  const avoid = brand?.visual?.avoid || '';

  const assets: MediaAsset[] = [];

  for (const piece of suite.pieces) {
    const dims = CARD_DIMENSIONS[piece.format];
    const topicContext = extractTopicSummary(piece.content);
    const platformNote = PLATFORM_GUIDANCE[piece.format];

    let prompt = `Create an image for a ${piece.format} post about "${suite.topic}". `;
    prompt += `Visual style: ${visualStyle}. Mood: ${mood}. `;
    prompt += `${platformNote} `;
    if (photography) prompt += `Photography direction: ${photography}. `;
    if (avoid) prompt += `Avoid: ${avoid}. `;
    prompt += `Context: ${topicContext}`;

    assets.push({
      type: 'prompt',
      format: piece.format,
      filename: `${piece.format}.txt`,
      width: dims.width,
      height: dims.height,
      prompt,
    });
  }

  return assets;
}
