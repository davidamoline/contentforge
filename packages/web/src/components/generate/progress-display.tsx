import type { LogEvent } from '@contentforge/core';
import { CheckCircle, AlertCircle, Info, Loader2 } from 'lucide-react';

export function ProgressDisplay({ events }: { events: LogEvent[] }) {
  if (events.length === 0) {
    return (
      <div className="flex items-center gap-3 rounded-lg border border-zinc-800 bg-zinc-900 p-4">
        <Loader2 className="h-4 w-4 animate-spin text-indigo-400" />
        <span className="text-sm text-zinc-400">Starting generation...</span>
      </div>
    );
  }

  return (
    <div className="space-y-1 rounded-lg border border-zinc-800 bg-zinc-900 p-4">
      {events.slice(-15).map((event, i) => (
        <div key={i} className="flex items-center gap-2 text-sm">
          {event.type === 'success' && <CheckCircle className="h-3.5 w-3.5 text-green-400" />}
          {event.type === 'error' && <AlertCircle className="h-3.5 w-3.5 text-red-400" />}
          {event.type === 'warn' && <AlertCircle className="h-3.5 w-3.5 text-yellow-400" />}
          {event.type === 'step' && <span className="text-xs text-cyan-400">[{event.current}/{event.total}]</span>}
          {(event.type === 'info' || event.type === 'header') && <Info className="h-3.5 w-3.5 text-blue-400" />}
          <span className={`${event.type === 'header' ? 'font-semibold text-white' : 'text-zinc-300'}`}>
            {event.message}
          </span>
        </div>
      ))}
    </div>
  );
}
