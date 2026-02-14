import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

export async function ensureDir(dirPath: string): Promise<void> {
  mkdirSync(dirPath, { recursive: true });
}

export async function writeOutput(content: string, filePath: string): Promise<void> {
  writeFileSync(filePath, content, 'utf-8');
}

export function generateOutputPath(topic: string, outputDir: string): string {
  const date = new Date().toISOString().split('T')[0];
  const slug = topic
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 50);
  return join(outputDir, `${date}-${slug}`);
}
