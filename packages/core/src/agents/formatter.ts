import { marked } from 'marked';
import { writeFileSync } from 'node:fs';
import type { ContentSuite, ClientProfile, ContentPiece } from '../types.js';
import type { MediaAsset } from '../media/types.js';
import { ensureDir, writeOutput } from '../utils/file-io.js';
import { join } from 'node:path';

export function toMarkdown(suite: ContentSuite): string {
  const lines: string[] = [
    `# Content Suite: ${suite.topic}`,
    `**Generated:** ${suite.generatedAt}  **Profile:** ${suite.profile}`,
    '',
  ];

  for (const piece of suite.pieces) {
    lines.push(`## ${piece.title}`, '', piece.content, '');
  }

  return lines.join('\n');
}

function htmlTemplate(title: string, bodyHtml: string): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${escapeHtml(title)}</title>
<style>
  * { margin: 0; padding: 0; box-sizing: border-box; }
  body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.7; color: #1a1a1a; max-width: 800px; margin: 0 auto; padding: 2rem 1.5rem; background: #fafafa; }
  h1 { font-size: 2rem; margin-bottom: 0.5rem; color: #111; }
  h2 { font-size: 1.5rem; margin-top: 2.5rem; margin-bottom: 1rem; padding-bottom: 0.5rem; border-bottom: 2px solid #e5e5e5; color: #222; }
  h3 { font-size: 1.2rem; margin-top: 1.5rem; margin-bottom: 0.5rem; }
  p { margin-bottom: 1rem; }
  .meta { color: #666; font-size: 0.9rem; margin-bottom: 2rem; }
  .piece { margin-bottom: 2rem; padding: 1.5rem; background: #fff; border-radius: 8px; border: 1px solid #e5e5e5; }
  .piece-content { white-space: pre-wrap; }
  .card-image { margin-bottom: 1rem; max-width: 100%; height: auto; border-radius: 4px; }
  ul, ol { margin-bottom: 1rem; padding-left: 1.5rem; }
  li { margin-bottom: 0.3rem; }
  strong { color: #111; }
  a { color: #2563eb; }
</style>
</head>
<body>
${bodyHtml}
</body>
</html>`;
}

function escapeHtml(text: string): string {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

export async function toHTML(suite: ContentSuite): Promise<string> {
  let bodyHtml = `<h1>Content Suite: ${escapeHtml(suite.topic)}</h1>\n`;
  bodyHtml += `<p class="meta">Generated: ${suite.generatedAt} &bull; Profile: ${escapeHtml(suite.profile)}</p>\n`;

  for (const piece of suite.pieces) {
    const contentHtml = await marked.parse(piece.content);

    // Find matching card image
    const card = suite.media?.find(m => m.type === 'card' && m.format === piece.format);
    const cardImg = card ? `<img class="card-image" src="${card.filename}" alt="${escapeHtml(piece.title)} card" />\n` : '';

    bodyHtml += `<h2>${escapeHtml(piece.title)}</h2>\n${cardImg}<div class="piece"><div class="piece-content">${contentHtml}</div></div>\n`;
  }

  return htmlTemplate(`Content Suite: ${suite.topic}`, bodyHtml);
}

function emailHtmlTemplate(piece: ContentPiece, bannerFilename?: string): string {
  const lines = piece.content.split('\n');
  let subject = '';
  let preview = '';
  const bodyLines: string[] = [];
  let pastHeaders = false;

  for (const line of lines) {
    if (line.startsWith('SUBJECT:')) {
      subject = line.replace('SUBJECT:', '').trim();
    } else if (line.startsWith('PREVIEW:')) {
      preview = line.replace('PREVIEW:', '').trim();
    } else {
      if (!pastHeaders && line.trim() === '') continue;
      pastHeaders = true;
      bodyLines.push(line);
    }
  }

  const body = bodyLines.join('<br>\n');
  const bannerImg = bannerFilename
    ? `<tr><td><img src="${bannerFilename}" alt="Banner" style="width:100%;height:auto;display:block;" /></td></tr>\n`
    : '';

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${escapeHtml(subject)}</title>
</head>
<body style="margin:0;padding:0;background:#f4f4f4;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;">
<div style="display:none;max-height:0;overflow:hidden;">${escapeHtml(preview)}</div>
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#f4f4f4;">
<tr><td align="center" style="padding:40px 20px;">
<table role="presentation" width="600" cellspacing="0" cellpadding="0" style="background:#ffffff;border-radius:8px;overflow:hidden;">
${bannerImg}<tr><td style="padding:40px 40px 30px;font-size:16px;line-height:1.7;color:#1a1a1a;">
${body}
</td></tr>
</table>
</td></tr>
</table>
</body>
</html>`;
}

async function writeMediaAssets(media: MediaAsset[], outputDir: string): Promise<void> {
  // Write image prompts to prompts/ subdirectory
  const prompts = media.filter(m => m.type === 'prompt');
  if (prompts.length > 0) {
    const promptsDir = join(outputDir, 'prompts');
    await ensureDir(promptsDir);
    for (const prompt of prompts) {
      writeOutput(prompt.prompt || '', join(promptsDir, prompt.filename));
    }
  }

  // Write card PNGs and AI images
  const images = media.filter(m => m.type === 'card' || m.type === 'ai-image');
  for (const img of images) {
    if (img.buffer) {
      writeFileSync(join(outputDir, img.filename), img.buffer);
    }
  }
}

export async function toFiles(suite: ContentSuite, outputDir: string): Promise<void> {
  await ensureDir(outputDir);

  const suiteMd = toMarkdown(suite);
  const suiteHtml = await toHTML(suite);

  await writeOutput(suiteMd, join(outputDir, 'suite.md'));
  await writeOutput(suiteHtml, join(outputDir, 'suite.html'));

  for (const piece of suite.pieces) {
    const filename = piece.format;

    await writeOutput(piece.content, join(outputDir, `${filename}.md`));

    if (piece.format === 'email') {
      const bannerCard = suite.media?.find(m => m.type === 'card' && m.format === 'email');
      const emailHtml = emailHtmlTemplate(piece, bannerCard?.filename);
      await writeOutput(emailHtml, join(outputDir, `${filename}.html`));
    } else {
      const pieceHtml = await marked.parse(piece.content);

      // Include card image reference in individual HTML files
      const card = suite.media?.find(m => m.type === 'card' && m.format === piece.format);
      const cardImg = card ? `<img class="card-image" src="${card.filename}" alt="${escapeHtml(piece.title)} card" style="max-width:100%;height:auto;border-radius:4px;margin-bottom:1rem;" />\n` : '';

      const fullHtml = htmlTemplate(piece.title, `${cardImg}<div class="piece"><div class="piece-content">${pieceHtml}</div></div>`);
      await writeOutput(fullHtml, join(outputDir, `${filename}.html`));
    }
  }

  // Write media assets (cards, AI images, prompts)
  if (suite.media?.length) {
    await writeMediaAssets(suite.media, outputDir);
  }
}
