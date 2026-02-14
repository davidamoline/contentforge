import { mkdirSync, writeFileSync, readFileSync, unlinkSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';

const UPLOAD_DIR = process.env.UPLOAD_DIR || './data/uploads';

function ensureDir(dir: string) {
  if (!existsSync(dir)) {
    mkdirSync(dir, { recursive: true });
  }
}

export function getUploadPath(userId: string, ...segments: string[]): string {
  return join(UPLOAD_DIR, userId, ...segments);
}

export function saveFile(filePath: string, data: Buffer | string): void {
  ensureDir(dirname(filePath));
  writeFileSync(filePath, data);
}

export function readFile(filePath: string): Buffer | null {
  try {
    return readFileSync(filePath);
  } catch {
    return null;
  }
}

export function deleteFile(filePath: string): void {
  try {
    if (existsSync(filePath)) unlinkSync(filePath);
  } catch {
    // ignore
  }
}

export function fileExists(filePath: string): boolean {
  return existsSync(filePath);
}
