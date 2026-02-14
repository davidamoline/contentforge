import { NextRequest } from 'next/server';
import { getEvents, getStatus } from '@/lib/utils/progress-store';

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  const encoder = new TextEncoder();
  let lastTimestamp = 0;

  const stream = new ReadableStream({
    async start(controller) {
      const send = (data: any) => {
        controller.enqueue(encoder.encode(`data: ${JSON.stringify(data)}\n\n`));
      };

      // Poll for events
      const interval = setInterval(() => {
        const events = getEvents(id, lastTimestamp);
        for (const event of events) {
          send({ type: 'event', event });
          lastTimestamp = event.timestamp;
        }

        const status = getStatus(id);
        if (status === 'completed' || status === 'failed') {
          send({ type: 'status', status });
          clearInterval(interval);
          controller.close();
        }
      }, 500);

      // Timeout after 5 minutes
      setTimeout(() => {
        clearInterval(interval);
        try { controller.close(); } catch {}
      }, 300000);
    },
  });

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      'Connection': 'keep-alive',
    },
  });
}
