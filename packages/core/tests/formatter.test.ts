import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { mkdirSync, rmSync, existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { toMarkdown, toHTML, toFiles } from '../src/agents/formatter.js';
import type { ContentSuite } from '../src/types.js';
import { generateOutputPath } from '../src/utils/file-io.js';

const mockSuite: ContentSuite = {
  topic: 'AI Trends 2026',
  profile: 'Default',
  generatedAt: '2026-02-14T12:00:00.000Z',
  pieces: [
    { format: 'blog' as const, title: 'Blog Post', content: '# AI in 2026\n\nAI is transforming business.' },
    { format: 'linkedin' as const, title: 'LinkedIn Post', content: 'AI is the future of business.\n\n#AI #Tech #Business' },
    { format: 'email' as const, title: 'Email Newsletter', content: 'SUBJECT: AI Trends You Need to Know\nPREVIEW: The top AI trends reshaping business\n\nHello!\n\nHere are the top trends...' },
    { format: 'seo' as const, title: 'SEO Metadata', content: 'TITLE: AI Trends 2026\nDESCRIPTION: Discover the top AI trends.' },
  ],
};

describe('toMarkdown', () => {
  it('produces markdown with all sections', () => {
    const md = toMarkdown(mockSuite);
    expect(md).toContain('# Content Suite: AI Trends 2026');
    expect(md).toContain('## Blog Post');
    expect(md).toContain('## LinkedIn Post');
    expect(md).toContain('## Email Newsletter');
    expect(md).toContain('## SEO Metadata');
    expect(md).toContain('**Generated:**');
    expect(md).toContain('**Profile:** Default');
  });
});

describe('toHTML', () => {
  it('produces valid HTML with styled content', async () => {
    const html = await toHTML(mockSuite);
    expect(html).toContain('<!DOCTYPE html>');
    expect(html).toContain('<title>Content Suite: AI Trends 2026</title>');
    expect(html).toContain('Blog Post');
    expect(html).toContain('LinkedIn Post');
    expect(html).toContain('<style>');
  });
});

describe('toFiles', () => {
  let tempDir: string;

  beforeEach(() => {
    tempDir = join(tmpdir(), `contentforge-test-${Date.now()}`);
  });

  afterEach(() => {
    if (existsSync(tempDir)) {
      rmSync(tempDir, { recursive: true });
    }
  });

  it('creates both md and html files', async () => {
    await toFiles(mockSuite, tempDir);

    expect(existsSync(join(tempDir, 'suite.md'))).toBe(true);
    expect(existsSync(join(tempDir, 'suite.html'))).toBe(true);
    expect(existsSync(join(tempDir, 'blog.md'))).toBe(true);
    expect(existsSync(join(tempDir, 'blog.html'))).toBe(true);
    expect(existsSync(join(tempDir, 'linkedin.md'))).toBe(true);
    expect(existsSync(join(tempDir, 'linkedin.html'))).toBe(true);
    expect(existsSync(join(tempDir, 'email.md'))).toBe(true);
    expect(existsSync(join(tempDir, 'email.html'))).toBe(true);
    expect(existsSync(join(tempDir, 'seo.md'))).toBe(true);
  });

  it('email html uses inline styles for email clients', async () => {
    await toFiles(mockSuite, tempDir);
    const emailHtml = readFileSync(join(tempDir, 'email.html'), 'utf-8');
    expect(emailHtml).toContain('role="presentation"');
    expect(emailHtml).toContain('style=');
    expect(emailHtml).toContain('AI Trends You Need to Know');
  });
});

describe('generateOutputPath', () => {
  it('creates date-stamped slug path', () => {
    const path = generateOutputPath('AI Trends 2026', './output');
    expect(path).toMatch(/output[/\\]\d{4}-\d{2}-\d{2}-ai-trends-2026$/);
  });

  it('handles special characters in topic', () => {
    const path = generateOutputPath('What\'s New in AI? (2026 Edition)', './output');
    expect(path).toMatch(/output[/\\]\d{4}-\d{2}-\d{2}-what-s-new-in-ai-2026-edition$/);
  });
});
