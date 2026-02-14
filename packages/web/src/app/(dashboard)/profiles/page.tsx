import { listProfiles } from '@/lib/actions/profiles';
import { Header } from '@/components/layout/header';
import Link from 'next/link';
import { Plus, Building2 } from 'lucide-react';

export default async function ProfilesPage() {
  const profiles = await listProfiles();

  return (
    <>
      <Header title="Profiles" />
      <div className="p-6">
        <div className="mb-6 flex items-center justify-between">
          <p className="text-sm text-zinc-400">{profiles.length} profile{profiles.length !== 1 ? 's' : ''}</p>
          <Link
            href="/profiles/new"
            className="flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-indigo-500"
          >
            <Plus className="h-4 w-4" />
            New Profile
          </Link>
        </div>
        {profiles.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-zinc-700 py-16">
            <Building2 className="mb-3 h-10 w-10 text-zinc-600" />
            <p className="mb-1 text-sm font-medium text-zinc-300">No profiles yet</p>
            <p className="mb-4 text-sm text-zinc-500">Create a profile to configure brand voice and visual identity</p>
            <Link
              href="/profiles/new"
              className="rounded-lg bg-zinc-800 px-4 py-2 text-sm font-medium text-white transition hover:bg-zinc-700"
            >
              Create your first profile
            </Link>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {profiles.map((p) => {
              const brand = p.brand as any;
              return (
                <Link
                  key={p.id}
                  href={`/profiles/${p.id}`}
                  className="rounded-xl border border-zinc-800 bg-zinc-900 p-5 transition hover:border-zinc-700"
                >
                  <div className="mb-3 flex items-center gap-3">
                    {brand?.colors && (
                      <div className="flex gap-1">
                        <div className="h-4 w-4 rounded-full" style={{ background: brand.colors.primary }} />
                        <div className="h-4 w-4 rounded-full" style={{ background: brand.colors.accent }} />
                      </div>
                    )}
                    <h3 className="font-semibold text-white">{p.name}</h3>
                  </div>
                  <p className="text-sm text-zinc-400">{p.industry}</p>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </>
  );
}
