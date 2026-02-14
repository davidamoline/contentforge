'use client';

import { createProfile, updateProfile, deleteProfile } from '@/lib/actions/profiles';
import { useState } from 'react';
import { toast } from 'sonner';
import { Trash2 } from 'lucide-react';

interface ProfileData {
  id?: string;
  name: string;
  industry: string;
  brandVoice: any;
  audience: any;
  guidelines: any;
  platforms: any;
  contentDefaults: any;
  brand: any;
  logoPath?: string | null;
}

export function ProfileForm({ profile }: { profile?: ProfileData }) {
  const isEditing = !!profile?.id;

  const [name, setName] = useState(profile?.name ?? '');
  const [industry, setIndustry] = useState(profile?.industry ?? '');
  const [tone, setTone] = useState(profile?.brandVoice?.tone ?? 'professional yet approachable');
  const [style, setStyle] = useState(profile?.brandVoice?.style ?? 'clear, concise, jargon-free');
  const [personality, setPersonality] = useState(profile?.brandVoice?.personality ?? 'knowledgeable helper');
  const [audiencePrimary, setAudiencePrimary] = useState(profile?.audience?.primary ?? '');
  const [audienceDemo, setAudienceDemo] = useState(profile?.audience?.demographics ?? '');
  const [dos, setDos] = useState<string[]>(profile?.guidelines?.dos ?? []);
  const [donts, setDonts] = useState<string[]>(profile?.guidelines?.donts ?? []);
  const [blogWordCount, setBlogWordCount] = useState(profile?.contentDefaults?.blogWordCount ?? 800);
  const [includeEmoji, setIncludeEmoji] = useState(profile?.contentDefaults?.includeEmoji ?? false);
  const [hashtagStyle, setHashtagStyle] = useState(profile?.contentDefaults?.hashtagStyle ?? 'camelCase');

  const [primaryColor, setPrimaryColor] = useState(profile?.brand?.colors?.primary ?? '#1a1a2e');
  const [secondaryColor, setSecondaryColor] = useState(profile?.brand?.colors?.secondary ?? '#16213e');
  const [accentColor, setAccentColor] = useState(profile?.brand?.colors?.accent ?? '#e94560');
  const [textColor, setTextColor] = useState(profile?.brand?.colors?.text ?? '#ffffff');
  const [bgColor, setBgColor] = useState(profile?.brand?.colors?.background ?? '#f5f5f5');
  const [visualStyle, setVisualStyle] = useState(profile?.brand?.visual?.style ?? 'modern and clean');
  const [visualMood, setVisualMood] = useState(profile?.brand?.visual?.mood ?? 'professional');
  const [showBrand, setShowBrand] = useState(!!profile?.brand);

  const [newDo, setNewDo] = useState('');
  const [newDont, setNewDont] = useState('');

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    const formData = new FormData();
    formData.set('name', name);
    formData.set('industry', industry);
    formData.set('brandVoice', JSON.stringify({ tone, style, personality }));
    formData.set('audience', JSON.stringify({ primary: audiencePrimary, demographics: audienceDemo || undefined }));
    formData.set('guidelines', JSON.stringify({ dos, donts }));
    formData.set('platforms', JSON.stringify({}));
    formData.set('contentDefaults', JSON.stringify({ blogWordCount, includeEmoji, hashtagStyle }));

    if (showBrand) {
      formData.set('brand', JSON.stringify({
        colors: { primary: primaryColor, secondary: secondaryColor, accent: accentColor, text: textColor, background: bgColor },
        visual: { style: visualStyle, mood: visualMood },
      }));
    } else {
      formData.set('brand', 'null');
    }

    const logoInput = document.getElementById('logo-upload') as HTMLInputElement;
    if (logoInput?.files?.[0]) {
      formData.set('logo', logoInput.files[0]);
    }

    try {
      if (isEditing) {
        await updateProfile(profile!.id!, formData);
        toast.success('Profile updated');
      } else {
        await createProfile(formData);
        toast.success('Profile created');
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to save profile');
    }
  }

  const inputClass = 'w-full rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-2 text-sm text-white placeholder-zinc-500 focus:border-indigo-500 focus:outline-none';
  const labelClass = 'block text-sm font-medium text-zinc-300 mb-1';

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      {/* Basic Info */}
      <section>
        <h2 className="mb-4 text-lg font-semibold text-white">Basic Info</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className={labelClass}>Name *</label>
            <input className={inputClass} value={name} onChange={e => setName(e.target.value)} required placeholder="My Brand" />
          </div>
          <div>
            <label className={labelClass}>Industry *</label>
            <input className={inputClass} value={industry} onChange={e => setIndustry(e.target.value)} required placeholder="B2B SaaS" />
          </div>
        </div>
      </section>

      {/* Brand Voice */}
      <section>
        <h2 className="mb-4 text-lg font-semibold text-white">Brand Voice</h2>
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className={labelClass}>Tone</label>
            <input className={inputClass} value={tone} onChange={e => setTone(e.target.value)} />
          </div>
          <div>
            <label className={labelClass}>Style</label>
            <input className={inputClass} value={style} onChange={e => setStyle(e.target.value)} />
          </div>
          <div>
            <label className={labelClass}>Personality</label>
            <input className={inputClass} value={personality} onChange={e => setPersonality(e.target.value)} />
          </div>
        </div>
      </section>

      {/* Audience */}
      <section>
        <h2 className="mb-4 text-lg font-semibold text-white">Audience</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className={labelClass}>Primary Audience *</label>
            <input className={inputClass} value={audiencePrimary} onChange={e => setAudiencePrimary(e.target.value)} required placeholder="Small business owners" />
          </div>
          <div>
            <label className={labelClass}>Demographics</label>
            <input className={inputClass} value={audienceDemo} onChange={e => setAudienceDemo(e.target.value)} placeholder="25-55, urban" />
          </div>
        </div>
      </section>

      {/* Guidelines */}
      <section>
        <h2 className="mb-4 text-lg font-semibold text-white">Guidelines</h2>
        <div className="grid gap-6 sm:grid-cols-2">
          <div>
            <label className={labelClass}>Do&apos;s</label>
            {dos.map((d, i) => (
              <div key={i} className="mb-1 flex items-center gap-2">
                <span className="flex-1 rounded bg-zinc-800 px-2 py-1 text-sm text-green-400">{d}</span>
                <button type="button" onClick={() => setDos(dos.filter((_, j) => j !== i))} className="text-xs text-zinc-500 hover:text-red-400">x</button>
              </div>
            ))}
            <div className="flex gap-2">
              <input className={inputClass} value={newDo} onChange={e => setNewDo(e.target.value)} placeholder="Add a do..."
                onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); if (newDo.trim()) { setDos([...dos, newDo.trim()]); setNewDo(''); } } }} />
              <button type="button" onClick={() => { if (newDo.trim()) { setDos([...dos, newDo.trim()]); setNewDo(''); } }} className="rounded-lg bg-zinc-700 px-3 py-2 text-xs text-white hover:bg-zinc-600">Add</button>
            </div>
          </div>
          <div>
            <label className={labelClass}>Don&apos;ts</label>
            {donts.map((d, i) => (
              <div key={i} className="mb-1 flex items-center gap-2">
                <span className="flex-1 rounded bg-zinc-800 px-2 py-1 text-sm text-red-400">{d}</span>
                <button type="button" onClick={() => setDonts(donts.filter((_, j) => j !== i))} className="text-xs text-zinc-500 hover:text-red-400">x</button>
              </div>
            ))}
            <div className="flex gap-2">
              <input className={inputClass} value={newDont} onChange={e => setNewDont(e.target.value)} placeholder="Add a don't..."
                onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); if (newDont.trim()) { setDonts([...donts, newDont.trim()]); setNewDont(''); } } }} />
              <button type="button" onClick={() => { if (newDont.trim()) { setDonts([...donts, newDont.trim()]); setNewDont(''); } }} className="rounded-lg bg-zinc-700 px-3 py-2 text-xs text-white hover:bg-zinc-600">Add</button>
            </div>
          </div>
        </div>
      </section>

      {/* Content Defaults */}
      <section>
        <h2 className="mb-4 text-lg font-semibold text-white">Content Defaults</h2>
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className={labelClass}>Blog Word Count</label>
            <input type="number" className={inputClass} value={blogWordCount} onChange={e => setBlogWordCount(Number(e.target.value))} min={100} max={5000} />
          </div>
          <div>
            <label className={labelClass}>Hashtag Style</label>
            <select className={inputClass} value={hashtagStyle} onChange={e => setHashtagStyle(e.target.value)}>
              <option value="camelCase">camelCase</option>
              <option value="lowercase">lowercase</option>
              <option value="UPPERCASE">UPPERCASE</option>
            </select>
          </div>
          <div className="flex items-end">
            <label className="flex items-center gap-2 text-sm text-zinc-300">
              <input type="checkbox" checked={includeEmoji} onChange={e => setIncludeEmoji(e.target.checked)} className="rounded border-zinc-600" />
              Include Emoji
            </label>
          </div>
        </div>
      </section>

      {/* Brand */}
      <section>
        <div className="mb-4 flex items-center gap-3">
          <h2 className="text-lg font-semibold text-white">Visual Brand</h2>
          <button type="button" onClick={() => setShowBrand(!showBrand)} className="text-xs text-indigo-400 hover:text-indigo-300">
            {showBrand ? 'Collapse' : 'Expand'}
          </button>
        </div>
        {showBrand && (
          <div className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-5">
              {[
                { label: 'Primary', value: primaryColor, set: setPrimaryColor },
                { label: 'Secondary', value: secondaryColor, set: setSecondaryColor },
                { label: 'Accent', value: accentColor, set: setAccentColor },
                { label: 'Text', value: textColor, set: setTextColor },
                { label: 'Background', value: bgColor, set: setBgColor },
              ].map(({ label, value, set }) => (
                <div key={label}>
                  <label className={labelClass}>{label}</label>
                  <div className="flex items-center gap-2">
                    <input type="color" value={value} onChange={e => set(e.target.value)} className="h-8 w-8 cursor-pointer rounded border-0 bg-transparent" />
                    <input className={inputClass} value={value} onChange={e => set(e.target.value)} />
                  </div>
                </div>
              ))}
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className={labelClass}>Visual Style</label>
                <input className={inputClass} value={visualStyle} onChange={e => setVisualStyle(e.target.value)} />
              </div>
              <div>
                <label className={labelClass}>Mood</label>
                <input className={inputClass} value={visualMood} onChange={e => setVisualMood(e.target.value)} />
              </div>
            </div>
            <div>
              <label className={labelClass}>Logo</label>
              <input id="logo-upload" type="file" accept="image/*" className="block w-full text-sm text-zinc-400 file:mr-3 file:rounded-lg file:border-0 file:bg-zinc-700 file:px-3 file:py-1.5 file:text-sm file:text-white hover:file:bg-zinc-600" />
            </div>
          </div>
        )}
      </section>

      {/* Actions */}
      <div className="flex items-center gap-3 border-t border-zinc-800 pt-6">
        <button type="submit" className="rounded-lg bg-indigo-600 px-6 py-2.5 text-sm font-medium text-white transition hover:bg-indigo-500">
          {isEditing ? 'Update Profile' : 'Create Profile'}
        </button>
        {isEditing && (
          <form action={async () => {
            if (confirm('Delete this profile?')) {
              await deleteProfile(profile!.id!);
            }
          }}>
            <button type="submit" className="flex items-center gap-2 rounded-lg bg-zinc-800 px-4 py-2.5 text-sm text-red-400 transition hover:bg-zinc-700">
              <Trash2 className="h-4 w-4" /> Delete
            </button>
          </form>
        )}
      </div>
    </form>
  );
}
