import type { ClientProfile, ContentSuite } from '../types.js';
import type { MediaAsset, ImageProviderName } from '../media/types.js';
import { buildImagePrompts } from '../media/prompt-builder.js';
import { generateBrandedCards } from '../media/branded-cards.js';
import { generateAIImages } from '../media/ai-images.js';
import { ConsoleLogger } from '../utils/logger.js';
import type { Logger } from '../utils/logger.js';

export interface MediaOptions {
  noMedia: boolean;
  aiImages: boolean;
  imageProvider?: ImageProviderName;
}

export async function generateMedia(
  suite: ContentSuite,
  profile: ClientProfile,
  options: MediaOptions,
  logger?: Logger,
): Promise<MediaAsset[]> {
  const log = logger ?? new ConsoleLogger();
  const allAssets: MediaAsset[] = [];

  // 1. Always generate image prompts (free, text-only)
  log.info('  Generating image prompts...');
  const prompts = buildImagePrompts(suite, profile);
  allAssets.push(...prompts);
  log.success(`  ${prompts.length} image prompts generated`);

  // 2. Generate branded cards (unless --no-media)
  if (!options.noMedia) {
    log.info('  Generating branded cards...');
    const cards = await generateBrandedCards(suite, profile);
    allAssets.push(...cards);
    log.success(`  ${cards.length} branded cards generated`);
  }

  // 3. AI images (opt-in via --ai-images)
  if (options.aiImages) {
    log.info('  Generating AI images...');
    const aiImages = await generateAIImages(prompts, {
      provider: options.imageProvider || 'openai',
    });
    allAssets.push(...aiImages);
  }

  return allAssets;
}
