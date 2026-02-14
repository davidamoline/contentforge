import { describe, it, expect } from 'vitest';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadProfile, listProfiles } from '../src/config/loader.js';
import { clientProfileSchema } from '../src/config/schema.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const profilesDir = resolve(__dirname, '../../../profiles');

describe('Config Schema', () => {
  it('validates a complete profile', () => {
    const result = clientProfileSchema.safeParse({
      name: 'Test',
      industry: 'Tech',
      brandVoice: { tone: 'professional', style: 'concise', personality: 'expert' },
      audience: { primary: 'developers' },
    });
    expect(result.success).toBe(true);
  });

  it('applies defaults for optional fields', () => {
    const result = clientProfileSchema.parse({
      name: 'Minimal',
      industry: 'General',
      brandVoice: { tone: 'casual', style: 'friendly', personality: 'helpful' },
      audience: { primary: 'everyone' },
    });
    expect(result.guidelines.dos).toEqual([]);
    expect(result.guidelines.donts).toEqual([]);
    expect(result.contentDefaults.blogWordCount).toBe(800);
    expect(result.contentDefaults.includeEmoji).toBe(false);
    expect(result.platforms).toEqual({});
  });

  it('rejects profile missing required name', () => {
    const result = clientProfileSchema.safeParse({
      industry: 'Tech',
      brandVoice: { tone: 'a', style: 'b', personality: 'c' },
      audience: { primary: 'devs' },
    });
    expect(result.success).toBe(false);
  });

  it('rejects profile missing required audience.primary', () => {
    const result = clientProfileSchema.safeParse({
      name: 'Test',
      industry: 'Tech',
      brandVoice: { tone: 'a', style: 'b', personality: 'c' },
      audience: {},
    });
    expect(result.success).toBe(false);
  });
});

describe('Config Loader', () => {
  it('loads default profile from profiles directory', () => {
    const profile = loadProfile(resolve(profilesDir, 'default.json'));
    expect(profile.name).toBe('Default');
    expect(profile.industry).toBe('General Business');
    expect(profile.brandVoice.tone).toBeDefined();
    expect(profile.audience.primary).toBeDefined();
  });

  it('loads example-realestate profile', () => {
    const profile = loadProfile(resolve(profilesDir, 'example-realestate.json'));
    expect(profile.name).toBe('Lakeside Realty');
    expect(profile.industry).toContain('Real Estate');
  });

  it('loads example-saas profile', () => {
    const profile = loadProfile(resolve(profilesDir, 'example-saas.json'));
    expect(profile.name).toBe('CloudMetrics Pro');
    expect(profile.contentDefaults.blogWordCount).toBe(1200);
  });

  it('throws on nonexistent profile', () => {
    expect(() => loadProfile(resolve(profilesDir, 'nonexistent.json'))).toThrow('Profile not found');
  });

  it('throws on invalid JSON file', () => {
    // Passing a valid JSON file that doesn't match profile schema
    expect(() => loadProfile(resolve(__dirname, '../tsconfig.json'))).toThrow('Profile validation failed');
  });
});

describe('listProfiles', () => {
  it('returns array of profile names', () => {
    const profiles = listProfiles();
    expect(profiles).toContain('default');
    expect(profiles).toContain('example-realestate');
    expect(profiles).toContain('example-saas');
    expect(profiles.length).toBe(4);
  });
});
