'use client';

import { useState, useEffect, useRef } from 'react';
import type { LogEvent } from '@contentforge/core';

export function useGenerationProgress(generationId: string, initialStatus: string) {
  const [events, setEvents] = useState<LogEvent[]>([]);
  const [status, setStatus] = useState(initialStatus);
  const esRef = useRef<EventSource | null>(null);

  useEffect(() => {
    if (status === 'completed' || status === 'failed') return;

    const es = new EventSource(`/api/generate/${generationId}/progress`);
    esRef.current = es;

    es.onmessage = (e) => {
      const data = JSON.parse(e.data);
      if (data.type === 'event') {
        setEvents(prev => [...prev, data.event]);
      } else if (data.type === 'status') {
        setStatus(data.status);
        if (data.status === 'completed' || data.status === 'failed') {
          es.close();
        }
      }
    };

    es.onerror = () => {
      es.close();
    };

    return () => {
      es.close();
    };
  }, [generationId, status]);

  return { events, status };
}
