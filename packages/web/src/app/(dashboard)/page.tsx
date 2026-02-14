import { Header } from '@/components/layout/header';
import { listGenerations } from '@/lib/actions/generations';
import { listProfiles } from '@/lib/actions/profiles';
import Link from 'next/link';
import { Sparkles, UserCircle, Clock, ArrowRight } from 'lucide-react';

export default async function DashboardPage() {
  const [generations, profiles] = await Promise.all([
    listGenerations(1, 5),
    listProfiles(),
  ]);

  return (
    <>
      <Header title="Dashboard" />
      <div className="p-6 space-y-8">
        {/* Quick Generate */}
        <section className="rounded-xl border border-zinc-800 bg-zinc-900 p-6">
          <h2 className="mb-4 text-lg font-semibold text-white">Quick Generate</h2>
          <form action="/generate" method="get" className="flex gap-3">
            <input
              name="topic"
              placeholder="Enter a topic and hit Generate..."
              className="flex-1 rounded-lg border border-zinc-700 bg-zinc-800 px-4 py-2.5 text-sm text-white placeholder-zinc-500 focus:border-indigo-500 focus:outline-none"
            />
            <Link
              href="/generate"
              className="flex items-center gap-2 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-indigo-500"
            >
              <Sparkles className="h-4 w-4" />
              Generate
            </Link>
          </form>
        </section>

        {/* Stats */}
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-5">
            <div className="flex items-center gap-3">
              <Sparkles className="h-5 w-5 text-indigo-400" />
              <span className="text-2xl font-bold text-white">{generations.length}</span>
            </div>
            <p className="mt-1 text-sm text-zinc-400">Recent Generations</p>
          </div>
          <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-5">
            <div className="flex items-center gap-3">
              <UserCircle className="h-5 w-5 text-green-400" />
              <span className="text-2xl font-bold text-white">{profiles.length}</span>
            </div>
            <p className="mt-1 text-sm text-zinc-400">Profiles</p>
          </div>
          <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-5">
            <div className="flex items-center gap-3">
              <Clock className="h-5 w-5 text-yellow-400" />
              <span className="text-2xl font-bold text-white">
                {generations.filter((g: any) => g.status === 'completed').length}
              </span>
            </div>
            <p className="mt-1 text-sm text-zinc-400">Completed</p>
          </div>
        </div>

        {/* Recent Generations */}
        <section>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-white">Recent Generations</h2>
            <Link href="/history" className="flex items-center gap-1 text-sm text-indigo-400 hover:text-indigo-300">
              View all <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          {generations.length === 0 ? (
            <p className="text-sm text-zinc-500">No generations yet. Start by generating some content!</p>
          ) : (
            <div className="space-y-2">
              {generations.map((gen: any) => (
                <Link
                  key={gen.id}
                  href={`/generate/${gen.id}`}
                  className="flex items-center justify-between rounded-lg border border-zinc-800 bg-zinc-900 px-4 py-3 transition hover:border-zinc-700"
                >
                  <div>
                    <p className="text-sm font-medium text-white">{gen.topic}</p>
                    <p className="text-xs text-zinc-500">{gen.provider} &bull; {gen.createdAt ? new Date(gen.createdAt).toLocaleDateString() : ''}</p>
                  </div>
                  <span className={`text-xs font-medium ${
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
        </section>
      </div>
    </>
  );
}
