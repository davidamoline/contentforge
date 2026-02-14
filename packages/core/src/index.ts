// Core engine exports
export { run } from './agents/orchestrator.js';
export { generateContent } from './agents/writer.js';
export { research } from './agents/researcher.js';
export { toMarkdown, toHTML, toFiles } from './agents/formatter.js';
export { generateMedia } from './agents/media-generator.js';

// Config exports
export { loadProfile, getProfilePath, getBrandsDir, listProfiles, parseProfile } from './config/loader.js';
export { clientProfileSchema, brandSchema } from './config/schema.js';

// Provider exports
export { AnthropicProvider } from './providers/anthropic.js';
export { OpenAIProvider } from './providers/openai.js';
export { GoogleProvider } from './providers/google.js';
export { LocalProvider } from './providers/local.js';

// Logger exports
export { ConsoleLogger, EventLogger } from './utils/logger.js';
export type { Logger, LogEvent } from './utils/logger.js';

// Media exports
export { buildImagePrompts } from './media/prompt-builder.js';
export { generateBrandedCards } from './media/branded-cards.js';
export { CARD_DIMENSIONS } from './media/types.js';

// Utility exports
export { ensureDir, writeOutput, generateOutputPath } from './utils/file-io.js';
export { ensureFonts } from './utils/font-manager.js';

// Type exports
export type {
  ClientProfile,
  Brief,
  ResearchContext,
  ContentPiece,
  ContentSuite,
  RunOptions,
  EngineOptions,
  PlatformConfig,
} from './types.js';
export { ContentFormat, ALL_FORMATS } from './types.js';
export type { BrandConfig, MediaAsset, ImageProviderName } from './media/types.js';
export type { LLMProvider, GenerateOptions, ProviderName } from './providers/types.js';
export type { ClientProfileInput } from './config/schema.js';
