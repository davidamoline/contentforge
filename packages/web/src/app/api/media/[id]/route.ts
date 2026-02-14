import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { mediaAssets } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { readFile } from '@/lib/utils/storage';

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  const asset = await db.query.mediaAssets.findFirst({
    where: eq(mediaAssets.id, id),
  });

  if (!asset) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 });
  }

  const data = readFile(asset.storagePath);
  if (!data) {
    return NextResponse.json({ error: 'File not found' }, { status: 404 });
  }

  return new NextResponse(new Uint8Array(data), {
    headers: {
      'Content-Type': asset.mimeType || 'application/octet-stream',
      'Content-Disposition': `inline; filename="${asset.filename}"`,
      'Cache-Control': 'public, max-age=31536000, immutable',
    },
  });
}
