'use client';

import { Download } from 'lucide-react';

interface Asset {
  id: string;
  type: string;
  format: string;
  filename: string;
  width: number | null;
  height: number | null;
}

export function MediaGallery({ generationId, assets }: { generationId: string; assets: Asset[] }) {
  const images = assets.filter(a => a.type === 'card' || a.type === 'ai-image');
  if (images.length === 0) return null;

  return (
    <div>
      <h3 className="mb-3 text-sm font-medium text-white">Media Assets</h3>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {images.map(asset => (
          <div key={asset.id} className="overflow-hidden rounded-lg border border-zinc-800 bg-zinc-900">
            <img
              src={`/api/media/${asset.id}`}
              alt={`${asset.format} ${asset.type}`}
              className="w-full"
            />
            <div className="flex items-center justify-between px-3 py-2">
              <span className="text-xs text-zinc-400">{asset.filename}</span>
              <a
                href={`/api/media/${asset.id}`}
                download={asset.filename}
                className="rounded p-1 text-zinc-400 transition hover:bg-zinc-800 hover:text-white"
              >
                <Download className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
