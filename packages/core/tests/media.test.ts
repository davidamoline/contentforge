import { describe, it, expect } from 'vitest';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { clientProfileSchema, brandSchema } from '../src/config/schema.js';
import { loadProfile } from '../src/config/loader.js';
import { buildImagePrompts } from '../src/media/prompt-builder.js';
import { CARD_DIMENSIONS } from '../src/media/types.js';
import { ContentFormat } from '../src/types.js';
import type { ContentSuite, ClientProfile } from '../src/types.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const profilesDir = resolve(__dirname, '../../../profiles');

function mockSuite(): ContentSuite {
  return {
    topic: 'AI for Small Business',
    profile: 'Test Profile',
    generatedAt: new Date().toISOString(),
    pieces: [
      { format: ContentFormat.BLOG, title: 'Blog Post', content: '# Why AI Matters\n\nAI is transforming business operations.' },
      { format: ContentFormat.LINKEDIN, title: 'LinkedIn Post', content: 'Your competitors are using AI. Are you?' },
      { format: ContentFormat.TWITTER, title: 'X/Twitter Post', content: 'AI is no longer optional for small business. #AI #Business' },
      { format: ContentFormat.INSTAGRAM, title: 'Instagram Caption', content: 'Your competitor just saved 18 hours this week.' },
      { format: ContentFormat.EMAIL, title: 'Email Newsletter', content: 'SUBJECT: AI is changing everything\nPREVIEW: Are you ready?\n\nHey there...' },
      { format: ContentFormat.SEO, title: 'SEO Metadata', content: 'TITLE: AI for Small Business 2026\nDESCRIPTION: Everything you need to know.' },
    ],
  };
}

function mockProfile(): ClientProfile {
  return clientProfileSchema.parse({
    name: 'Test Brand',
    industry: 'Tech',
    brandVoice: { tone: 'professional', style: 'concise', personality: 'expert' },
    audience: { primary: 'business owners' },
    brand: {
      colors: {
        primary: '#0f172a',
        secondary: '#1e293b',
        accent: '#3b82f6',
        text: '#ffffff',
        background: '#f8fafc',
      },
      visual: {
        style: 'modern and clean',
        mood: 'professional',
      },
    },
  }) as ClientProfile;
}

describe('Brand Schema Validation', () => {
  it('validates a complete brand config', () => {
    const result = brandSchema.safeParse({
      logo: 'logo.png',
      colors: {
        primary: '#0f172a',
        secondary: '#1e293b',
        accent: '#3b82f6',
        text: '#ffffff',
        background: '#f8fafc',
      },
      fonts: { heading: 'Inter', body: 'Inter' },
      visual: { style: 'modern', mood: 'professional', photography: 'clean tech', avoid: 'stock photos' },
    });
    expect(result.success).toBe(true);
  });

  it('rejects invalid hex color', () => {
    const result = brandSchema.safeParse({
      colors: {
        primary: 'not-a-color',
        secondary: '#1e293b',
        accent: '#3b82f6',
        text: '#ffffff',
        background: '#f8fafc',
      },
      visual: { style: 'modern', mood: 'pro' },
    });
    expect(result.success).toBe(false);
  });

  it('applies default colors when brand is minimal', () => {
    const result = brandSchema.parse({
      visual: { style: 'clean', mood: 'friendly' },
    });
    expect(result.colors.primary).toBe('#1a1a2e');
    expect(result.colors.accent).toBe('#e94560');
  });

  it('brand section is optional in profile', () => {
    const result = clientProfileSchema.safeParse({
      name: 'NoBrand',
      industry: 'General',
      brandVoice: { tone: 'casual', style: 'fun', personality: 'helper' },
      audience: { primary: 'everyone' },
    });
    expect(result.success).toBe(true);
    expect(result.data?.brand).toBeUndefined();
  });
});

describe('Prompt Builder', () => {
  it('generates prompts for all content formats', () => {
    const suite = mockSuite();
    const profile = mockProfile();
    const prompts = buildImagePrompts(suite, profile);

    expect(prompts).toHaveLength(6);
    for (const prompt of prompts) {
      expect(prompt.type).toBe('prompt');
      expect(prompt.prompt).toBeDefined();
      expect(prompt.prompt!.length).toBeGreaterThan(50);
    }
  });

  it('prompts include topic and brand style', () => {
    const suite = mockSuite();
    const profile = mockProfile();
    const prompts = buildImagePrompts(suite, profile);

    const blogPrompt = prompts.find(p => p.format === ContentFormat.BLOG);
    expect(blogPrompt?.prompt).toContain('AI for Small Business');
    expect(blogPrompt?.prompt).toContain('modern and clean');
  });

  it('prompt dimensions match platform specs', () => {
    const suite = mockSuite();
    const profile = mockProfile();
    const prompts = buildImagePrompts(suite, profile);

    for (const prompt of prompts) {
      const expected = CARD_DIMENSIONS[prompt.format];
      expect(prompt.width).toBe(expected.width);
      expect(prompt.height).toBe(expected.height);
    }
  });
});

describe('Card Dimensions', () => {
  it('has dimensions for all content formats', () => {
    for (const format of Object.values(ContentFormat)) {
      expect(CARD_DIMENSIONS[format]).toBeDefined();
      expect(CARD_DIMENSIONS[format].width).toBeGreaterThan(0);
      expect(CARD_DIMENSIONS[format].height).toBeGreaterThan(0);
    }
  });

  it('instagram is square', () => {
    expect(CARD_DIMENSIONS[ContentFormat.INSTAGRAM].width).toBe(1080);
    expect(CARD_DIMENSIONS[ContentFormat.INSTAGRAM].height).toBe(1080);
  });
});

describe('Profile Backward Compatibility', () => {
  it('loads solas-ai profile with brand section', () => {
    const profile = loadProfile(resolve(profilesDir, 'solas-ai.json'));
    expect(profile.name).toBe('Solas AI');
    expect(profile.brand).toBeDefined();
    expect(profile.brand?.colors.primary).toBe('#0f172a');
    expect(profile.brand?.visual.style).toContain('modern');
  });

  it('profiles without brand still load correctly', () => {
    const result = clientProfileSchema.safeParse({
      name: 'Legacy',
      industry: 'Old School',
      brandVoice: { tone: 'formal', style: 'verbose', personality: 'authority' },
      audience: { primary: 'executives' },
    });
    expect(result.success).toBe(true);
    expect(result.data?.brand).toBeUndefined();
  });
});
