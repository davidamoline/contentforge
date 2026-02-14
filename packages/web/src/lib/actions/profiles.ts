'use server';

import { db } from '@/db';
import { profiles } from '@/db/schema';
import { auth } from '@/lib/auth';
import { parseProfile } from '@contentforge/core';
import { eq, and } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { nanoid } from 'nanoid';
import { saveFile, deleteFile, getUploadPath } from '@/lib/utils/storage';

async function requireUser() {
  const session = await auth();
  if (!session?.user?.id) throw new Error('Unauthorized');
  return session.user.id;
}

function slugify(name: string): string {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 50);
}

export async function createProfile(formData: FormData) {
  const userId = await requireUser();
  const id = nanoid();

  const data = {
    name: formData.get('name') as string,
    industry: formData.get('industry') as string,
    brandVoice: JSON.parse(formData.get('brandVoice') as string || '{}'),
    audience: JSON.parse(formData.get('audience') as string || '{}'),
    guidelines: JSON.parse(formData.get('guidelines') as string || '{"dos":[],"donts":[]}'),
    platforms: JSON.parse(formData.get('platforms') as string || '{}'),
    contentDefaults: JSON.parse(formData.get('contentDefaults') as string || '{}'),
    brand: JSON.parse(formData.get('brand') as string || 'null'),
  };

  // Validate through core schema
  parseProfile(data);

  // Handle logo upload
  let logoPath: string | undefined;
  const logo = formData.get('logo') as File | null;
  if (logo && logo.size > 0) {
    const ext = logo.name.split('.').pop() || 'png';
    const path = getUploadPath(userId, 'profiles', id, `logo.${ext}`);
    const buffer = Buffer.from(await logo.arrayBuffer());
    saveFile(path, buffer);
    logoPath = path;
  }

  await db.insert(profiles).values({
    id,
    userId,
    name: data.name,
    slug: slugify(data.name),
    industry: data.industry,
    brandVoice: data.brandVoice,
    audience: data.audience,
    guidelines: data.guidelines,
    platforms: data.platforms,
    contentDefaults: data.contentDefaults,
    brand: data.brand,
    logoPath,
  });

  revalidatePath('/profiles');
  redirect(`/profiles/${id}`);
}

export async function updateProfile(id: string, formData: FormData) {
  const userId = await requireUser();

  const data = {
    name: formData.get('name') as string,
    industry: formData.get('industry') as string,
    brandVoice: JSON.parse(formData.get('brandVoice') as string || '{}'),
    audience: JSON.parse(formData.get('audience') as string || '{}'),
    guidelines: JSON.parse(formData.get('guidelines') as string || '{"dos":[],"donts":[]}'),
    platforms: JSON.parse(formData.get('platforms') as string || '{}'),
    contentDefaults: JSON.parse(formData.get('contentDefaults') as string || '{}'),
    brand: JSON.parse(formData.get('brand') as string || 'null'),
  };

  parseProfile(data);

  // Handle logo upload
  let logoPath: string | undefined;
  const logo = formData.get('logo') as File | null;
  if (logo && logo.size > 0) {
    const ext = logo.name.split('.').pop() || 'png';
    const path = getUploadPath(userId, 'profiles', id, `logo.${ext}`);
    const buffer = Buffer.from(await logo.arrayBuffer());
    saveFile(path, buffer);
    logoPath = path;
  }

  await db.update(profiles)
    .set({
      name: data.name,
      slug: slugify(data.name),
      industry: data.industry,
      brandVoice: data.brandVoice,
      audience: data.audience,
      guidelines: data.guidelines,
      platforms: data.platforms,
      contentDefaults: data.contentDefaults,
      brand: data.brand,
      ...(logoPath ? { logoPath } : {}),
      updatedAt: new Date(),
    })
    .where(and(eq(profiles.id, id), eq(profiles.userId, userId)));

  revalidatePath('/profiles');
  revalidatePath(`/profiles/${id}`);
}

export async function deleteProfile(id: string) {
  const userId = await requireUser();
  await db.delete(profiles).where(and(eq(profiles.id, id), eq(profiles.userId, userId)));
  revalidatePath('/profiles');
  redirect('/profiles');
}

export async function getProfile(id: string) {
  const userId = await requireUser();
  const result = await db.query.profiles.findFirst({
    where: and(eq(profiles.id, id), eq(profiles.userId, userId)),
  });
  return result ?? null;
}

export async function listProfiles() {
  const userId = await requireUser();
  return db.query.profiles.findMany({
    where: eq(profiles.userId, userId),
    orderBy: (p, { desc }) => [desc(p.createdAt)],
  });
}

export async function duplicateProfile(id: string) {
  const userId = await requireUser();
  const existing = await db.query.profiles.findFirst({
    where: and(eq(profiles.id, id), eq(profiles.userId, userId)),
  });
  if (!existing) throw new Error('Profile not found');

  const newId = nanoid();
  const newName = `${existing.name} (Copy)`;

  await db.insert(profiles).values({
    ...existing,
    id: newId,
    name: newName,
    slug: slugify(newName),
    createdAt: new Date(),
    updatedAt: new Date(),
  });

  revalidatePath('/profiles');
  redirect(`/profiles/${newId}`);
}
