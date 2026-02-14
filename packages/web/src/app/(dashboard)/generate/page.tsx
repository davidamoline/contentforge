import { Header } from '@/components/layout/header';
import { GenerateForm } from '@/components/generate/generate-form';
import { listProfiles } from '@/lib/actions/profiles';
import { getConfiguredProviders } from '@/lib/actions/settings';

export default async function GeneratePage() {
  const profiles = await listProfiles();
  const providers = await getConfiguredProviders();

  return (
    <>
      <Header title="Generate Content" />
      <div className="mx-auto max-w-2xl p-6">
        <GenerateForm profiles={profiles} configuredProviders={providers} />
      </div>
    </>
  );
}
