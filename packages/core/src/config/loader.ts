import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { resolve, dirname, basename, extname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { clientProfileSchema } from './schema.js';
import type { ClientProfile } from '../types.js';
import { ConsoleLogger } from '../utils/logger.js';
import type { Logger } from '../utils/logger.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Walk up from a starting directory to find a parent that contains profiles/
function walkUp(start: string): string | null {
  let dir = resolve(start);
  for (let i = 0; i < 10; i++) {
    if (existsSync(resolve(dir, 'profiles'))) return dir;
    const parent = dirname(dir);
    if (parent === dir) break;
    dir = parent;
  }
  return null;
}

// Find the monorepo root (has profiles/ dir)
// Use process.cwd() first (reliable across test/runtime environments),
// then fall back to __dirname walk-up
function findRoot(): string {
  return walkUp(process.cwd()) ?? walkUp(__dirname) ?? resolve(__dirname, '../..');
}

const ROOT_DIR = findRoot();
const PROFILES_DIR = resolve(ROOT_DIR, 'profiles');
const BRANDS_DIR = resolve(ROOT_DIR, 'brands');

const defaultLogger = new ConsoleLogger();

export function loadProfile(profilePath: string): ClientProfile {
  let fullPath: string;
  let profileName: string;

  if (profilePath.includes('/') || profilePath.includes('\\') || profilePath.endsWith('.json')) {
    fullPath = resolve(profilePath);
    profileName = basename(fullPath, '.json');
  } else {
    fullPath = resolve(PROFILES_DIR, `${profilePath}.json`);
    profileName = profilePath;
  }

  let raw: string;
  try {
    raw = readFileSync(fullPath, 'utf-8');
  } catch {
    throw new Error(`Profile not found: ${fullPath}`);
  }

  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    throw new Error(`Invalid JSON in profile: ${fullPath}`);
  }

  const result = clientProfileSchema.safeParse(data);
  if (!result.success) {
    const issues = result.error.issues.map(i => `  - ${i.path.join('.')}: ${i.message}`).join('\n');
    throw new Error(`Profile validation failed for ${fullPath}:\n${issues}`);
  }

  const profile = result.data as ClientProfile;

  // Resolve brand asset paths relative to brands/{profileName}/
  if (profile.brand) {
    const brandDir = resolve(BRANDS_DIR, profileName);

    if (profile.brand.logo) {
      const logoPath = resolve(brandDir, profile.brand.logo);
      if (existsSync(logoPath)) {
        profile.brand.logo = logoPath;
      } else {
        defaultLogger.warn(`Brand logo not found: ${logoPath} (will generate cards without logo)`);
        profile.brand.logo = undefined;
      }
    }

    if (profile.brand.fonts?.headingFile) {
      const fontPath = resolve(brandDir, profile.brand.fonts.headingFile);
      if (existsSync(fontPath)) {
        profile.brand.fonts.headingFile = fontPath;
      } else {
        defaultLogger.warn(`Heading font not found: ${fontPath} (will use Inter)`);
        profile.brand.fonts.headingFile = undefined;
      }
    }

    if (profile.brand.fonts?.bodyFile) {
      const fontPath = resolve(brandDir, profile.brand.fonts.bodyFile);
      if (existsSync(fontPath)) {
        profile.brand.fonts.bodyFile = fontPath;
      } else {
        defaultLogger.warn(`Body font not found: ${fontPath} (will use Inter)`);
        profile.brand.fonts.bodyFile = undefined;
      }
    }
  }

  return profile;
}

export function getProfilePath(name: string): string {
  if (name.includes('/') || name.includes('\\') || name.endsWith('.json')) {
    return resolve(name);
  }
  return resolve(PROFILES_DIR, `${name}.json`);
}

export function getBrandsDir(): string {
  return BRANDS_DIR;
}

export function listProfiles(): string[] {
  try {
    return readdirSync(PROFILES_DIR)
      .filter(f => f.endsWith('.json'))
      .map(f => basename(f, extname(f)));
  } catch {
    return [];
  }
}

/**
 * Parse and validate a profile from any source (e.g., database JSON).
 * Unlike loadProfile(), this doesn't read from the filesystem.
 */
export function parseProfile(data: unknown): ClientProfile {
  const result = clientProfileSchema.safeParse(data);
  if (!result.success) {
    const issues = result.error.issues.map(i => `  - ${i.path.join('.')}: ${i.message}`).join('\n');
    throw new Error(`Profile validation failed:\n${issues}`);
  }
  return result.data as ClientProfile;
}
