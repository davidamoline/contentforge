import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ConsoleLogger } from './logger.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Walk up to find fonts/ dir (works from both monorepo and flat layouts)
function findFontsDir(): string {
  let dir = __dirname;
  for (let i = 0; i < 10; i++) {
    const candidate = resolve(dir, 'fonts');
    if (existsSync(candidate)) return candidate;
    dir = dirname(dir);
  }
  // Default: create next to profiles/
  let root = __dirname;
  for (let i = 0; i < 10; i++) {
    if (existsSync(resolve(root, 'profiles'))) return resolve(root, 'fonts');
    root = dirname(root);
  }
  return resolve(__dirname, '../../fonts');
}

const FONTS_DIR = findFontsDir();
const log = new ConsoleLogger();

const FONT_FILES = {
  regular: 'Inter-Regular.ttf',
  bold: 'Inter-Bold.ttf',
};

// Google Fonts CDN TTF URLs (stable, served directly by gstatic)
const GOOGLE_FONTS_TTF: Record<string, string> = {
  'Inter-Regular.ttf':
    'https://fonts.gstatic.com/s/inter/v20/UcCO3FwrK3iLTeHuS_nVMrMxCp50SjIw2boKoduKmMEVuLyfMZg.ttf',
  'Inter-Bold.ttf':
    'https://fonts.gstatic.com/s/inter/v20/UcCO3FwrK3iLTeHuS_nVMrMxCp50SjIw2boKoduKmMEVuFuYMZg.ttf',
};

export interface FontData {
  regular: Buffer;
  bold: Buffer;
}

function fontsExist(): boolean {
  return (
    existsSync(resolve(FONTS_DIR, FONT_FILES.regular)) &&
    existsSync(resolve(FONTS_DIR, FONT_FILES.bold))
  );
}

async function downloadFont(name: string): Promise<Buffer> {
  const url = GOOGLE_FONTS_TTF[name];
  log.info(`  Downloading ${name}...`);
  const response = await fetch(url, {
    headers: { 'User-Agent': 'ContentForge/2.0' },
    redirect: 'follow',
  });
  if (!response.ok) {
    throw new Error(`Failed to download ${name}: ${response.status} ${response.statusText}`);
  }
  const arrayBuffer = await response.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);

  if (buffer.length < 4) {
    throw new Error(`Downloaded ${name} is too small (${buffer.length} bytes)`);
  }

  return buffer;
}

export async function ensureFonts(): Promise<FontData> {
  if (fontsExist()) {
    return {
      regular: readFileSync(resolve(FONTS_DIR, FONT_FILES.regular)),
      bold: readFileSync(resolve(FONTS_DIR, FONT_FILES.bold)),
    };
  }

  log.info('Downloading fonts (first-time setup)...');
  mkdirSync(FONTS_DIR, { recursive: true });

  const regular = await downloadFont(FONT_FILES.regular);
  writeFileSync(resolve(FONTS_DIR, FONT_FILES.regular), regular);

  const bold = await downloadFont(FONT_FILES.bold);
  writeFileSync(resolve(FONTS_DIR, FONT_FILES.bold), bold);

  log.success('Fonts cached in fonts/');

  return { regular, bold };
}
