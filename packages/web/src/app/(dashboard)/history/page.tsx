import { Header } from '@/components/layout/header';
import { listGenerations } from '@/lib/actions/generations';
import Link from 'next/link';
import { Clock } from 'lucide-react';

export default async function HistoryPage() {
  const generations = await listGenerations(1, 50);

  return (
    <>
      <Header title="History" />
      <div className="p-6">
        {generations.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-zinc-700 py-16">
            <Clock className="mb-3 h-10 w-10 text-zinc-600" />
            <p className="mb-1 text-sm font-medium text-zinc-300">No generations yet</p>
            <p className="mb-4 text-sm text-zinc-500">Your content generation history will appear here</p>
            <Link href="/generate" className="rounded-lg bg-zinc-800 px-4 py-2 text-sm font-medium text-white transition hover:bg-zinc-700">
              Generate content
            </Link>
          </div>
        ) : (
          <div className="space-y-2">
            {generations.map((gen: any) => (
              <Link
                key={gen.id}
                href={gen.status === 'completed' ? `/history/${gen.id}` : `/generate/${gen.id}`}
                className="flex items-center justify-between rounded-lg border border-zinc-800 bg-zinc-900 px-4 py-3 transition hover:border-zinc-700"
              >
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-white">{gen.topic}</p>
                  <p className="text-xs text-zinc-500">
                    {gen.provider} &bull; {gen.createdAt ? new Date(gen.createdAt).toLocaleDateString() : ''}
                  </p>
                </div>
                <span className={`ml-3 shrink-0 text-xs font-medium ${
                  gen.status === 'completed' ? 'text-green-400' :
                  gen.status === 'failed' ? 'text-red-400' :
                  gen.status === 'running' ? 'text-yellow-400' : 'text-zinc-500'
                }`}>
                  {gen.status}
                </span>
              </Link>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
