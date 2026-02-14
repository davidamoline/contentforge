import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { mkdirSync, rmSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import type { LLMProvider } from '../src/providers/types.js';
import { ContentFormat } from '../src/types.js';
import { generateContent } from '../src/agents/writer.js';
import { research } from '../src/agents/researcher.js';
import { loadProfile } from '../src/config/loader.js';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

function createMockProvider(response?: string): LLMProvider {
  return {
    name: 'mock',
    generate: vi.fn().mockResolvedValue(
      response ??
        '# Test Blog Post\n\nThis is mock generated content about the topic.\n\n## Key Points\n\n- Point one\n- Point two',
    ),
  };
}

function createResearchMockProvider(): LLMProvider {
  const researchResponse = JSON.stringify({
    keyPoints: ['Key point 1', 'Key point 2', 'Key point 3'],
    angles: ['Educational', 'How-to'],
    industryContext: 'This topic is relevant to the industry because...',
    competitorAngles: ['Common angle 1'],
    trendHooks: ['Trending hook 1'],
  });

  return {
    name: 'mock',
    generate: vi.fn().mockResolvedValue(researchResponse),
  };
}

describe('Writer - generateContent', () => {
  it('generates content for all formats', async () => {
    const provider = createMockProvider();
    const profile = loadProfile(resolve(__dirname, '../../../profiles/default.json'));
    const brief = { topic: 'AI Trends' };

    const suite = await generateContent(brief, profile, provider);

    expect(suite.topic).toBe('AI Trends');
    expect(suite.profile).toBe('Default');
    expect(suite.pieces.length).toBe(6);
    expect(provider.generate).toHaveBeenCalledTimes(6);
  });

  it('generates content for filtered formats only', async () => {
    const provider = createMockProvider();
    const profile = loadProfile(resolve(__dirname, '../../../profiles/default.json'));
    const brief = { topic: 'AI Trends' };

    const suite = await generateContent(brief, profile, provider, undefined, [
      ContentFormat.BLOG,
      ContentFormat.LINKEDIN,
    ]);

    expect(suite.pieces.length).toBe(2);
    expect(suite.pieces[0].format).toBe('blog');
    expect(suite.pieces[1].format).toBe('linkedin');
    expect(provider.generate).toHaveBeenCalledTimes(2);
  });

  it('includes research context when provided', async () => {
    const provider = createMockProvider();
    const profile = loadProfile(resolve(__dirname, '../../../profiles/default.json'));
    const brief = { topic: 'AI Trends' };
    const researchCtx = {
      keyPoints: ['AI is growing'],
      angles: ['educational'],
      industryContext: 'relevant context',
      competitorAngles: ['common angle'],
      trendHooks: ['trending now'],
    };

    await generateContent(brief, profile, provider, researchCtx, [ContentFormat.BLOG]);

    const callArg = (provider.generate as ReturnType<typeof vi.fn>).mock.calls[0][0] as string;
    expect(callArg).toContain('AI is growing');
    expect(callArg).toContain('relevant context');
  });
});

describe('Researcher', () => {
  it('returns structured research context', async () => {
    const provider = createResearchMockProvider();
    const profile = loadProfile(resolve(__dirname, '../../../profiles/default.json'));

    const ctx = await research('AI Trends', profile, provider);

    expect(ctx.keyPoints).toHaveLength(3);
    expect(ctx.angles).toHaveLength(2);
    expect(ctx.industryContext).toBeTruthy();
    expect(ctx.competitorAngles).toHaveLength(1);
    expect(ctx.trendHooks).toHaveLength(1);
  });

  it('handles unparseable research output gracefully', async () => {
    const provider: LLMProvider = {
      name: 'mock',
      generate: vi.fn().mockResolvedValue('This is not JSON at all, just random text about the topic.'),
    };
    const profile = loadProfile(resolve(__dirname, '../../../profiles/default.json'));

    const ctx = await research('AI Trends', profile, provider);

    expect(ctx.keyPoints).toHaveLength(1);
    expect(ctx.keyPoints[0]).toContain('This is not JSON');
  });
});
