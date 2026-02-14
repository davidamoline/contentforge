import { Header } from '@/components/layout/header';
import { listApiKeys, saveApiKey, deleteApiKey } from '@/lib/actions/settings';
import { Key, Trash2, Plus } from 'lucide-react';

export default async function SettingsPage() {
  const keys = await listApiKeys();

  return (
    <>
      <Header title="Settings" />
      <div className="mx-auto max-w-2xl p-6 space-y-8">
        {/* API Keys */}
        <section>
          <h2 className="mb-4 text-lg font-semibold text-white">API Keys</h2>
          <p className="mb-4 text-sm text-zinc-400">
            Add your LLM provider API keys. Keys are encrypted at rest and never exposed.
          </p>

          {/* Existing keys */}
          {keys.length > 0 && (
            <div className="mb-4 space-y-2">
              {keys.map(k => (
                <div key={k.id} className="flex items-center justify-between rounded-lg border border-zinc-800 bg-zinc-900 px-4 py-3">
                  <div className="flex items-center gap-3">
                    <Key className="h-4 w-4 text-zinc-500" />
                    <div>
                      <p className="text-sm font-medium text-white">{k.provider}</p>
                      <p className="text-xs text-zinc-500">{k.maskedKey}</p>
                    </div>
                  </div>
                  <form action={async () => {
                    'use server';
                    await deleteApiKey(k.id);
                  }}>
                    <button type="submit" className="rounded-lg p-1.5 text-zinc-500 transition hover:bg-zinc-800 hover:text-red-400">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </form>
                </div>
              ))}
            </div>
          )}

          {/* Add key form */}
          <form action={saveApiKey} className="rounded-lg border border-zinc-800 bg-zinc-900 p-4 space-y-3">
            <div className="grid gap-3 sm:grid-cols-3">
              <div>
                <label className="block text-xs font-medium text-zinc-400 mb-1">Provider</label>
                <select name="provider" className="w-full rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-2 text-sm text-white focus:border-indigo-500 focus:outline-none">
                  <option value="anthropic">Anthropic</option>
                  <option value="openai">OpenAI</option>
                  <option value="google">Google</option>
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-zinc-400 mb-1">API Key</label>
                <input name="key" type="password" required placeholder="sk-..." className="w-full rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-2 text-sm text-white placeholder-zinc-500 focus:border-indigo-500 focus:outline-none" />
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-zinc-400 mb-1">Label (optional)</label>
              <input name="label" placeholder="e.g., Production key" className="w-full rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-2 text-sm text-white placeholder-zinc-500 focus:border-indigo-500 focus:outline-none" />
            </div>
            <button type="submit" className="flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-indigo-500">
              <Plus className="h-4 w-4" /> Add Key
            </button>
          </form>
        </section>
      </div>
    </>
  );
}
