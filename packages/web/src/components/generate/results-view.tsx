'use client';

import { useGenerationProgress } from '@/hooks/use-generation-progress';
import { ProgressDisplay } from './progress-display';
import { ContentPieceView } from './content-piece';
import { MediaGallery } from './media-gallery';
import { useState } from 'react';

interface Generation {
  id: string;
  topic: string;
  status: string;
  provider: string;
  result: any;
  error: string | null;
  createdAt: Date | null;
  completedAt: Date | null;
  mediaAssets: Array<{
    id: string;
    type: string;
    format: string;
    filename: string;
    width: number | null;
    height: number | null;
  }>;
}

export function ResultsView({ generation }: { generation: Generation }) {
  const { events, status } = useGenerationProgress(generation.id, generation.status);
  const [activeTab, setActiveTab] = useState<string | null>(null);

  const isRunning = status === 'running' || status === 'pending';
  const suite = generation.result;
  const pieces = suite?.pieces ?? [];
  const currentTab = activeTab ?? pieces[0]?.format;

  return (
    <div className="space-y-6">
      {/* Status badge */}
      <div className="flex items-center gap-3">
        <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
          status === 'completed' ? 'bg-green-900/50 text-green-400' :
          status === 'failed' ? 'bg-red-900/50 text-red-400' :
          status === 'running' ? 'bg-yellow-900/50 text-yellow-400' :
          'bg-zinc-800 text-zinc-400'
        }`}>
          {status}
        </span>
        <span className="text-sm text-zinc-500">{generation.provider}</span>
        {generation.completedAt && (
          <span className="text-sm text-zinc-500">
            {new Date(generation.completedAt).toLocaleString()}
          </span>
        )}
      </div>

      {/* Progress (while running) */}
      {isRunning && <ProgressDisplay events={events} />}

      {/* Error */}
      {status === 'failed' && generation.error && (
        <div className="rounded-lg border border-red-800 bg-red-900/20 p-4">
          <p className="text-sm text-red-400">{generation.error}</p>
        </div>
      )}

      {/* Content tabs */}
      {pieces.length > 0 && (
        <>
          <div className="flex gap-1 border-b border-zinc-800">
            {pieces.map((piece: any) => (
              <button
                key={piece.format}
                onClick={() => setActiveTab(piece.format)}
                className={`border-b-2 px-4 py-2 text-sm font-medium transition ${
                  currentTab === piece.format
                    ? 'border-indigo-500 text-white'
                    : 'border-transparent text-zinc-400 hover:text-zinc-200'
                }`}
              >
                {piece.title}
              </button>
            ))}
          </div>

          {pieces.filter((p: any) => p.format === currentTab).map((piece: any) => (
            <ContentPieceView key={piece.format} piece={piece} />
          ))}
        </>
      )}

      {/* Media */}
      {generation.mediaAssets.length > 0 && (
        <MediaGallery generationId={generation.id} assets={generation.mediaAssets} />
      )}
    </div>
  );
}
