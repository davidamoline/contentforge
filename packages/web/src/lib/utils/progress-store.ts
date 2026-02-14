import type { LogEvent } from '@contentforge/core';

const store = new Map<string, LogEvent[]>();
const statusStore = new Map<string, 'running' | 'completed' | 'failed'>();

export function pushEvent(generationId: string, event: LogEvent): void {
  const events = store.get(generationId) ?? [];
  events.push(event);
  store.set(generationId, events);
}

export function getEvents(generationId: string, after = 0): LogEvent[] {
  const events = store.get(generationId) ?? [];
  return events.filter(e => e.timestamp > after);
}

export function setStatus(generationId: string, status: 'running' | 'completed' | 'failed'): void {
  statusStore.set(generationId, status);
}

export function getStatus(generationId: string): 'running' | 'completed' | 'failed' | 'pending' {
  return statusStore.get(generationId) ?? 'pending';
}

export function clearGeneration(generationId: string): void {
  store.delete(generationId);
  statusStore.delete(generationId);
}
