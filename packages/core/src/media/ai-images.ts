import OpenAI from 'openai';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { ContentFormat } from '../types.js';
import type { ImageProvider, ImageOptions, ImageProviderName, MediaAsset } from './types.js';
import { ConsoleLogger } from '../utils/logger.js';

const log = new ConsoleLogger();

class OpenAIImageProvider implements ImageProvider {
  name = 'openai';
  private client: OpenAI;

  constructor() {
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) throw new Error('OPENAI_API_KEY environment variable is required for AI image generation');
    this.client = new OpenAI({ apiKey });
  }

  async generateImage(prompt: string, options: ImageOptions): Promise<Buffer> {
    const response = await this.client.images.generate({
      model: 'gpt-image-1',
      prompt,
      n: 1,
      size: options.width >= 1024 ? '1536x1024' : '1024x1024',
    });

    const b64 = response.data?.[0]?.b64_json;
    if (!b64) throw new Error('No image data returned from OpenAI');

    return Buffer.from(b64, 'base64');
  }
}

class GoogleImageProvider implements ImageProvider {
  name = 'google';
  private genAI: GoogleGenerativeAI;

  constructor() {
    const apiKey = process.env.GOOGLE_API_KEY;
    if (!apiKey) throw new Error('GOOGLE_API_KEY environment variable is required for Google image generation');
    this.genAI = new GoogleGenerativeAI(apiKey);
  }

  async generateImage(prompt: string, _options: ImageOptions): Promise<Buffer> {
    const model = this.genAI.getGenerativeModel({
      model: 'gemini-2.0-flash',
      generationConfig: {
        responseModalities: ['image', 'text'],
      } as any,
    });

    const response = await model.generateContent(prompt);
    const parts = response.response.candidates?.[0]?.content?.parts || [];

    for (const part of parts) {
      if ((part as any).inlineData) {
        const data = (part as any).inlineData;
        return Buffer.from(data.data, 'base64');
      }
    }

    throw new Error('No image data returned from Google');
  }
}

export function createImageProvider(name: ImageProviderName): ImageProvider {
  switch (name) {
    case 'openai':
      return new OpenAIImageProvider();
    case 'google':
      return new GoogleImageProvider();
    default:
      throw new Error(`Unknown image provider: ${name}. Valid: openai, google`);
  }
}

export async function generateAIImages(
  prompts: MediaAsset[],
  options: { provider: ImageProviderName },
): Promise<MediaAsset[]> {
  let provider: ImageProvider;
  try {
    provider = createImageProvider(options.provider);
  } catch (err) {
    log.warn(`AI image generation skipped: ${err instanceof Error ? err.message : String(err)}`);
    return [];
  }

  const assets: MediaAsset[] = [];

  // Only generate AI image for the blog hero (most impactful use of API budget)
  const blogPrompt = prompts.find(p => p.format === ContentFormat.BLOG);
  if (!blogPrompt?.prompt) {
    log.warn('No blog prompt found for AI image generation');
    return [];
  }

  log.info(`  Generating AI image via ${provider.name}...`);

  try {
    const buffer = await provider.generateImage(blogPrompt.prompt, {
      width: blogPrompt.width,
      height: blogPrompt.height,
    });

    assets.push({
      type: 'ai-image',
      format: ContentFormat.BLOG,
      filename: 'blog-hero-ai.png',
      width: blogPrompt.width,
      height: blogPrompt.height,
      buffer,
    });

    log.success('  AI blog hero image generated');
  } catch (err) {
    log.warn(`  AI image generation failed: ${err instanceof Error ? err.message : String(err)}`);
  }

  return assets;
}
