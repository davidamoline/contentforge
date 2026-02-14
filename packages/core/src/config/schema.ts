import { z } from 'zod';

const hexColor = z.string().regex(/^#[0-9a-fA-F]{6}$/, 'Must be a hex color (e.g. #1a1a2e)');

const platformConfigSchema = z.object({
  hashtags: z.number().int().min(0).default(3),
  maxLength: z.number().int().min(1).default(1300),
});

const brandColorsSchema = z.object({
  primary: hexColor.default('#1a1a2e'),
  secondary: hexColor.default('#16213e'),
  accent: hexColor.default('#e94560'),
  text: hexColor.default('#ffffff'),
  background: hexColor.default('#f5f5f5'),
});

const brandFontsSchema = z.object({
  heading: z.string().optional(),
  body: z.string().optional(),
  headingFile: z.string().optional(),
  bodyFile: z.string().optional(),
});

const brandVisualSchema = z.object({
  style: z.string().default('modern and clean'),
  mood: z.string().default('professional'),
  photography: z.string().optional(),
  avoid: z.string().optional(),
});

export const brandSchema = z.object({
  logo: z.string().optional(),
  colors: brandColorsSchema.default({
    primary: '#1a1a2e',
    secondary: '#16213e',
    accent: '#e94560',
    text: '#ffffff',
    background: '#f5f5f5',
  }),
  fonts: brandFontsSchema.optional(),
  visual: brandVisualSchema.default({
    style: 'modern and clean',
    mood: 'professional',
  }),
});

export const clientProfileSchema = z.object({
  name: z.string().min(1, 'Profile name is required'),
  industry: z.string().min(1, 'Industry is required'),
  brandVoice: z.object({
    tone: z.string().min(1).default('professional yet approachable'),
    style: z.string().min(1).default('clear, concise, jargon-free'),
    personality: z.string().min(1).default('knowledgeable helper'),
  }),
  audience: z.object({
    primary: z.string().min(1, 'Primary audience is required'),
    demographics: z.string().optional(),
  }),
  guidelines: z.object({
    dos: z.array(z.string()).default([]),
    donts: z.array(z.string()).default([]),
  }).default({ dos: [], donts: [] }),
  platforms: z.object({
    linkedin: platformConfigSchema.optional(),
    twitter: platformConfigSchema.optional(),
    instagram: platformConfigSchema.optional(),
  }).default({}),
  contentDefaults: z.object({
    blogWordCount: z.number().int().min(100).default(800),
    includeEmoji: z.boolean().default(false),
    hashtagStyle: z.string().default('camelCase'),
  }).default({ blogWordCount: 800, includeEmoji: false, hashtagStyle: 'camelCase' }),
  brand: brandSchema.optional(),
});

export type ClientProfileInput = z.input<typeof clientProfileSchema>;
