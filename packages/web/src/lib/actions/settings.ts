'use server';

import { db } from '@/db';
import { apiKeys } from '@/db/schema';
import { auth } from '@/lib/auth';
import { encrypt, decrypt, maskKey } from '@/lib/utils/encryption';
import { eq, and } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';

async function requireUser() {
  const session = await auth();
  if (!session?.user?.id) throw new Error('Unauthorized');
  return session.user.id;
}

export async function saveApiKey(formData: FormData) {
  const userId = await requireUser();
  const provider = formData.get('provider') as string;
  const key = formData.get('key') as string;
  const label = formData.get('label') as string || provider;

  if (!provider || !key) throw new Error('Provider and key are required');

  const encrypted = encrypt(key);

  // Upsert: delete existing then insert
  await db.delete(apiKeys).where(
    and(eq(apiKeys.userId, userId), eq(apiKeys.provider, provider))
  );

  await db.insert(apiKeys).values({
    userId,
    provider,
    encryptedKey: encrypted,
    label,
  });

  revalidatePath('/settings');
}

export async function listApiKeys() {
  const userId = await requireUser();
  const keys = await db.query.apiKeys.findMany({
    where: eq(apiKeys.userId, userId),
  });

  return keys.map(k => ({
    id: k.id,
    provider: k.provider,
    label: k.label,
    maskedKey: maskKey(decrypt(k.encryptedKey)),
    lastUsed: k.lastUsed,
    createdAt: k.createdAt,
  }));
}

export async function deleteApiKey(id: string) {
  const userId = await requireUser();
  await db.delete(apiKeys).where(and(eq(apiKeys.id, id), eq(apiKeys.userId, userId)));
  revalidatePath('/settings');
}

export async function getConfiguredProviders() {
  const userId = await requireUser();
  const keys = await db.query.apiKeys.findMany({
    where: eq(apiKeys.userId, userId),
    columns: { provider: true },
  });
  return keys.map(k => k.provider);
}
