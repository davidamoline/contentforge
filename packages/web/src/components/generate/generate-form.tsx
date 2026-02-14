'use client';

import { startGeneration } from '@/lib/actions/generate';
import { useState } from 'react';
import { Sparkles } from 'lucide-react';

const ALL_FORMATS = ['blog', 'linkedin', 'twitter', 'instagram', 'email', 'seo'];
const ALL_PROVIDERS = ['anthropic', 'openai', 'google'];

interface Props {
  profiles: Array<{ id: string; name: string }>;
  configuredProviders: string[];
}

export function GenerateForm({ profiles, configuredProviders }: Props) {
  const [formats, setFormats] = useState<string[]>(ALL_FORMATS);
  const [pending, setPending] = useState(false);

  const toggleFormat = (f: string) => {
    setFormats(prev => prev.includes(f) ? prev.filter(x => x !== f) : [...prev, f]);
  };

  const inputClass = 'w-full rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-2 text-sm text-white placeholder-zinc-500 focus:border-indigo-500 focus:outline-none';
  const labelClass = 'block text-sm font-medium text-zinc-300 mb-1';

  return (
    <form action={async (formData) => {
      setPending(true);
      formData.set('formats', formats.join(','));
      await startGeneration(formData);
    }} className="space-y-6">
      <div>
        <label className={labelClass}>Topic *</label>
        <input name="topic" className={inputClass} required placeholder="e.g., AI productivity tools for small businesses" />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className={labelClass}>Profile</label>
          <select name="profileId" className={inputClass}>
            <option value="">Default</option>
            {profiles.map(p => (
              <option key={p.id} value={p.id}>{p.name}</option>
            ))}
          </select>
        </div>
        <div>
          <label className={labelClass}>Provider</label>
          <select name="provider" className={inputClass} defaultValue="anthropic">
            {ALL_PROVIDERS.map(p => (
              <option key={p} value={p}>
                {p.charAt(0).toUpperCase() + p.slice(1)}
                {configuredProviders.includes(p) ? '' : ' (no key)'}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label className={labelClass}>Angle (optional)</label>
        <input name="angle" className={inputClass} placeholder="e.g., thought leadership, how-to, contrarian" />
      </div>

      <div>
        <label className={labelClass}>Keywords (optional, comma-separated)</label>
        <input name="keywords" className={inputClass} placeholder="AI tools, productivity, automation" />
      </div>

      <div>
        <label className={labelClass}>Notes (optional)</label>
        <textarea name="notes" rows={2} className={inputClass} placeholder="Any additional context or requirements..." />
      </div>

      <div>
        <label className={labelClass}>Formats</label>
        <div className="flex flex-wrap gap-2">
          {ALL_FORMATS.map(f => (
            <button
              key={f}
              type="button"
              onClick={() => toggleFormat(f)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                formats.includes(f)
                  ? 'bg-indigo-600 text-white'
                  : 'bg-zinc-800 text-zinc-400 hover:bg-zinc-700'
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      <div className="flex gap-4">
        <label className="flex items-center gap-2 text-sm text-zinc-300">
          <input type="checkbox" name="noResearch" value="true" className="rounded border-zinc-600" />
          Skip Research
        </label>
        <label className="flex items-center gap-2 text-sm text-zinc-300">
          <input type="checkbox" name="noMedia" value="true" className="rounded border-zinc-600" />
          Skip Media
        </label>
        <label className="flex items-center gap-2 text-sm text-zinc-300">
          <input type="checkbox" name="aiImages" value="true" className="rounded border-zinc-600" />
          AI Images ($)
        </label>
      </div>

      <button
        type="submit"
        disabled={pending}
        className="flex w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 px-6 py-3 text-sm font-medium text-white transition hover:bg-indigo-500 disabled:opacity-50"
      >
        <Sparkles className="h-4 w-4" />
        {pending ? 'Starting...' : 'Generate Content'}
      </button>
    </form>
  );
}
