import type { Brief, ClientProfile, ContentSuite, ContentPiece, ContentFormat, ResearchContext } from '../types.js';
import { ALL_FORMATS } from '../types.js';
import type { LLMProvider } from '../providers/types.js';
import {
  buildBlogPrompt,
  buildLinkedInPrompt,
  buildTwitterPrompt,
  buildInstagramPrompt,
  buildEmailPrompt,
  buildSEOPrompt,
} from '../templates/prompts.js';
import { ConsoleLogger } from '../utils/logger.js';
import type { Logger } from '../utils/logger.js';

type PromptBuilder = (brief: Brief, profile: ClientProfile, research?: ResearchContext) => string;

const promptBuilders: Record<string, PromptBuilder> = {
  blog: buildBlogPrompt,
  linkedin: buildLinkedInPrompt,
  twitter: buildTwitterPrompt,
  instagram: buildInstagramPrompt,
  email: buildEmailPrompt,
  seo: buildSEOPrompt,
};

const formatLabels: Record<string, string> = {
  blog: 'Blog Post',
  linkedin: 'LinkedIn Post',
  twitter: 'X/Twitter Post',
  instagram: 'Instagram Caption',
  email: 'Email Newsletter',
  seo: 'SEO Metadata',
};

async function generatePiece(
  format: ContentFormat,
  brief: Brief,
  profile: ClientProfile,
  provider: LLMProvider,
  research?: ResearchContext,
): Promise<ContentPiece> {
  const builder = promptBuilders[format];
  if (!builder) {
    throw new Error(`No prompt builder for format: ${format}`);
  }

  const prompt = builder(brief, profile, research);
  const content = await provider.generate(prompt);

  return {
    format,
    title: formatLabels[format] ?? format,
    content: content.trim(),
  };
}

export async function generateContent(
  brief: Brief,
  profile: ClientProfile,
  provider: LLMProvider,
  research?: ResearchContext,
  formats?: ContentFormat[],
  logger?: Logger,
): Promise<ContentSuite> {
  const log = logger ?? new ConsoleLogger();
  const targetFormats = formats ?? brief.targetFormats ?? ALL_FORMATS;
  const totalSteps = targetFormats.length;

  log.info(`Generating ${totalSteps} content pieces with ${provider.name}...`);

  const pieces: ContentPiece[] = [];
  for (let i = 0; i < targetFormats.length; i++) {
    const format = targetFormats[i];
    log.step(i + 1, totalSteps, `Generating ${formatLabels[format] ?? format}...`);

    try {
      const piece = await generatePiece(format, brief, profile, provider, research);
      pieces.push(piece);
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      log.warn(`Failed to generate ${format}: ${msg}`);
    }
  }

  return {
    topic: brief.topic,
    profile: profile.name,
    generatedAt: new Date().toISOString(),
    research,
    pieces,
  };
}
