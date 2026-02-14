'use client';

import ReactMarkdown from 'react-markdown';
import { Copy, Download } from 'lucide-react';
import { toast } from 'sonner';

export function ContentPieceView({ piece }: { piece: { format: string; title: string; content: string } }) {
  const copyContent = () => {
    navigator.clipboard.writeText(piece.content);
    toast.success('Copied to clipboard');
  };

  const downloadContent = () => {
    const blob = new Blob([piece.content], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${piece.format}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="rounded-xl border border-zinc-800 bg-zinc-900">
      <div className="flex items-center justify-between border-b border-zinc-800 px-4 py-3">
        <h3 className="text-sm font-medium text-white">{piece.title}</h3>
        <div className="flex gap-1">
          <button onClick={copyContent} className="rounded-lg p-1.5 text-zinc-400 transition hover:bg-zinc-800 hover:text-white" title="Copy">
            <Copy className="h-4 w-4" />
          </button>
          <button onClick={downloadContent} className="rounded-lg p-1.5 text-zinc-400 transition hover:bg-zinc-800 hover:text-white" title="Download">
            <Download className="h-4 w-4" />
          </button>
        </div>
      </div>
      <div className="prose prose-invert prose-sm max-w-none p-4">
        <ReactMarkdown>{piece.content}</ReactMarkdown>
      </div>
    </div>
  );
}
