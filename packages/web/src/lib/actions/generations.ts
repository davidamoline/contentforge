'use server';

import { db } from '@/db';
import { generations, mediaAssets } from '@/db/schema';
import { auth } from '@/lib/auth';
import { eq, and, desc } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';

async function requireUser() {
  const session = await auth();
  if (!session?.user?.id) throw new Error('Unauthorized');
  return session.user.id;
}

export async function listGenerations(page = 1, limit = 20) {
  const userId = await requireUser();
  const offset = (page - 1) * limit;

  const results = await db.query.generations.findMany({
    where: eq(generations.userId, userId),
    orderBy: [desc(generations.createdAt)],
    limit,
    offset,
  });

  return results;
}

export async function getGeneration(id: string) {
  const userId = await requireUser();
  const gen = await db.query.generations.findFirst({
    where: and(eq(generations.id, id), eq(generations.userId, userId)),
  });
  if (!gen) return null;

  const media = await db.query.mediaAssets.findMany({
    where: eq(mediaAssets.generationId, id),
  });

  return { ...gen, mediaAssets: media };
}

export async function deleteGeneration(id: string) {
  const userId = await requireUser();
  await db.delete(generations).where(and(eq(generations.id, id), eq(generations.userId, userId)));
  revalidatePath('/history');
}
