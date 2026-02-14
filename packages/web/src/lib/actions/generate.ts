'use server';

import { db } from '@/db';
import { generations, mediaAssets, apiKeys } from '@/db/schema';
import { auth } from '@/lib/auth';
import { run, EventLogger, parseProfile } from '@contentforge/core';
import type { EngineOptions, ContentSuite } from '@contentforge/core';
import { eq, and } from 'drizzle-orm';
import { nanoid } from 'nanoid';
import { decrypt } from '@/lib/utils/encryption';
import { pushEvent, setStatus } from '@/lib/utils/progress-store';
import { saveFile, getUploadPath } from '@/lib/utils/storage';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

async function requireUser() {
  const session = await auth();
  if (!session?.user?.id) throw new Error('Unauthorized');
  return session.user.id;
}

export async function startGeneration(formData: FormData) {
  const userId = await requireUser();
  const id = nanoid();

  const topic = formData.get('topic') as string;
  const profileId = formData.get('profileId') as string | null;
  const provider = formData.get('provider') as string || 'anthropic';
  const angle = formData.get('angle') as string | null;
  const keywords = formData.get('keywords') as string | null;
  const notes = formData.get('notes') as string | null;
  const formats = formData.get('formats') as string | null;
  const noResearch = formData.get('noResearch') === 'true';
  const noMedia = formData.get('noMedia') === 'true';
  const aiImages = formData.get('aiImages') === 'true';

  const brief = {
    topic,
    angle: angle || undefined,
    keywords: keywords ? keywords.split(',').map(k => k.trim()) : undefined,
    notes: notes || undefined,
  };

  // Create generation record
  await db.insert(generations).values({
    id,
    userId,
    profileId: profileId || undefined,
    topic,
    brief,
    formats: formats ? formats.split(',') : null,
    provider,
    options: { noResearch, noMedia, aiImages },
    status: 'pending',
  });

  // Fire async generation
  runGeneration(id, userId, profileId, provider, brief, {
    noResearch,
    noMedia,
    aiImages,
    formats: formats ? formats.split(',') : undefined,
  }).catch(() => {});

  redirect(`/generate/${id}`);
}

async function runGeneration(
  generationId: string,
  userId: string,
  profileId: string | null,
  provider: string,
  brief: { topic: string; angle?: string; keywords?: string[]; notes?: string },
  opts: { noResearch: boolean; noMedia: boolean; aiImages: boolean; formats?: string[] },
) {
  // Update status to running
  await db.update(generations)
    .set({ status: 'running', startedAt: new Date() })
    .where(eq(generations.id, generationId));
  setStatus(generationId, 'running');

  try {
    // Load profile from DB if set
    let profile;
    if (profileId) {
      const dbProfile = await db.query.profiles.findFirst({
        where: eq(generations.id, profileId),
      });
      if (dbProfile) {
        profile = parseProfile({
          name: dbProfile.name,
          industry: dbProfile.industry,
          brandVoice: dbProfile.brandVoice,
          audience: dbProfile.audience,
          guidelines: dbProfile.guidelines,
          platforms: dbProfile.platforms || {},
          contentDefaults: dbProfile.contentDefaults,
          brand: dbProfile.brand || undefined,
        });
      }
    }

    // Decrypt user's API key
    let apiKey: string | undefined;
    const keyRecord = await db.query.apiKeys.findFirst({
      where: and(eq(apiKeys.userId, userId), eq(apiKeys.provider, provider)),
    });
    if (keyRecord) {
      apiKey = decrypt(keyRecord.encryptedKey);
      await db.update(apiKeys).set({ lastUsed: new Date() }).where(eq(apiKeys.id, keyRecord.id));
    }

    // Create event logger for SSE streaming
    const logger = new EventLogger((event) => {
      pushEvent(generationId, event);
    });

    const engineOpts: EngineOptions = {
      brief,
      profilePath: 'default',
      provider,
      outputDir: '',
      noResearch: opts.noResearch,
      noMedia: opts.noMedia,
      aiImages: opts.aiImages,
      formats: opts.formats as any,
      skipFileOutput: true,
      logger,
      apiKey,
      ...(profile ? { profile } : {}),
    };

    const suite = await run(engineOpts);

    // Store result (strip buffers from media)
    const resultForDb: any = {
      ...suite,
      media: suite.media?.map(m => ({ ...m, buffer: undefined })),
    };

    // Save media files to disk
    if (suite.media) {
      for (const asset of suite.media) {
        if (asset.buffer) {
          const path = getUploadPath(userId, 'generations', generationId, asset.filename);
          saveFile(path, asset.buffer);

          await db.insert(mediaAssets).values({
            generationId,
            type: asset.type,
            format: asset.format,
            filename: asset.filename,
            width: asset.width,
            height: asset.height,
            storagePath: path,
            prompt: asset.prompt,
            mimeType: asset.type === 'prompt' ? 'text/plain' : 'image/png',
            sizeBytes: asset.buffer.length,
          });
        }
      }
    }

    await db.update(generations)
      .set({ status: 'completed', result: resultForDb, completedAt: new Date() })
      .where(eq(generations.id, generationId));
    setStatus(generationId, 'completed');
  } catch (err) {
    const errorMsg = err instanceof Error ? err.message : String(err);
    await db.update(generations)
      .set({ status: 'failed', error: errorMsg, completedAt: new Date() })
      .where(eq(generations.id, generationId));
    setStatus(generationId, 'failed');
  }

  revalidatePath(`/generate/${generationId}`);
  revalidatePath('/history');
}
