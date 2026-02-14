import { NextRequest, NextResponse } from 'next/server';
import { getGeneration } from '@/lib/actions/generations';
import { toMarkdown, toHTML } from '@contentforge/core';

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const format = req.nextUrl.searchParams.get('format') || 'md';

  const gen = await getGeneration(id);
  if (!gen?.result) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 });
  }

  const suite = gen.result as any;

  if (format === 'html') {
    const html = await toHTML(suite);
    return new NextResponse(html, {
      headers: {
        'Content-Type': 'text/html',
        'Content-Disposition': `attachment; filename="${gen.topic}.html"`,
      },
    });
  }

  const md = toMarkdown(suite);
  return new NextResponse(md, {
    headers: {
      'Content-Type': 'text/markdown',
      'Content-Disposition': `attachment; filename="${gen.topic}.md"`,
    },
  });
}
