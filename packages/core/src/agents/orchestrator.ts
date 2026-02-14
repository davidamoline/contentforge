import type { RunOptions, EngineOptions, ClientProfile, ContentSuite } from '../types.js';
import { loadProfile } from '../config/loader.js';
import { AnthropicProvider } from '../providers/anthropic.js';
import { OpenAIProvider } from '../providers/openai.js';
import { GoogleProvider } from '../providers/google.js';
import { LocalProvider } from '../providers/local.js';
import type { LLMProvider, ProviderName } from '../providers/types.js';
import { research } from './researcher.js';
import { generateContent } from './writer.js';
import { generateMedia } from './media-generator.js';
import { toFiles } from './formatter.js';
import { generateOutputPath } from '../utils/file-io.js';
import { ConsoleLogger } from '../utils/logger.js';
import type { Logger } from '../utils/logger.js';
import type { ImageProviderName } from '../media/types.js';

function createProvider(name: string, model?: string, apiKey?: string): LLMProvider {
  switch (name as ProviderName) {
    case 'anthropic':
      return new AnthropicProvider(model, apiKey);
    case 'openai':
      return new OpenAIProvider(model, apiKey);
    case 'google':
      return new GoogleProvider(model, apiKey);
    case 'local':
      return new LocalProvider(model);
    default:
      throw new Error(`Unknown provider: ${name}. Valid options: anthropic, openai, google, local`);
  }
}

function countSteps(options: RunOptions | EngineOptions): number {
  let steps = 3; // provider, generate, write/return
  if (!('profile' in options && options.profile)) steps++; // load profile step
  if (!options.noResearch) steps++;
  if (!options.noMedia) steps++;
  return steps;
}

export async function run(options: RunOptions | EngineOptions): Promise<ContentSuite> {
  const log: Logger = ('logger' in options && options.logger) ? options.logger : new ConsoleLogger();
  const engineOpts = options as Partial<EngineOptions>;

  log.header('ContentForge');
  const totalSteps = countSteps(options);
  let step = 0;

  // 1. Load or use provided profile
  let profile: ClientProfile;
  if (engineOpts.profile) {
    profile = engineOpts.profile;
    log.info(`Using profile: ${profile.name} (${profile.industry})`);
  } else {
    log.step(++step, totalSteps, 'Loading client profile...');
    profile = loadProfile(options.profilePath);
    log.success(`Profile loaded: ${profile.name} (${profile.industry})`);
  }
  if (profile.brand) {
    log.info(`  Brand: ${profile.brand.colors.primary} primary, ${profile.brand.colors.accent} accent`);
  }

  // 2. Initialize provider
  log.step(++step, totalSteps, `Initializing ${options.provider} provider...`);
  const provider = createProvider(options.provider, options.model, engineOpts.apiKey);
  log.success(`Provider ready: ${provider.name}`);

  // 3. Research (unless skipped)
  let researchContext = undefined;
  if (!options.noResearch) {
    log.step(++step, totalSteps, 'Researching topic...');
    researchContext = await research(options.brief.topic, profile, provider, log);
  }

  // 4. Generate content
  log.step(++step, totalSteps, 'Generating content...');
  const suite = await generateContent(
    options.brief,
    profile,
    provider,
    researchContext,
    options.formats,
    log,
  );

  // 5. Generate media (unless --no-media)
  if (!options.noMedia) {
    log.step(++step, totalSteps, 'Generating media assets...');
    const media = await generateMedia(suite, profile, {
      noMedia: false,
      aiImages: options.aiImages,
      imageProvider: (options.imageProvider as ImageProviderName) || undefined,
    }, log);
    suite.media = media;

    const cards = media.filter(m => m.type === 'card').length;
    const prompts = media.filter(m => m.type === 'prompt').length;
    const aiImages = media.filter(m => m.type === 'ai-image').length;
    log.success(`Generated ${cards} branded cards, ${prompts} image prompts${aiImages ? `, ${aiImages} AI images` : ''}`);
  }

  // 6. Write output (unless skipFileOutput)
  if (!engineOpts.skipFileOutput) {
    log.step(++step, totalSteps, 'Writing output files...');
    const outputPath = generateOutputPath(options.brief.topic, options.outputDir);
    await toFiles(suite, outputPath);
    log.success(`Output written to: ${outputPath}`);
  }

  const mediaNote = suite.media?.length ? ` + ${suite.media.filter(m => m.type === 'card').length} images` : '';
  log.info(`Generated ${suite.pieces.length} content pieces${mediaNote}`);

  return suite;
}
