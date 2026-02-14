import { getProfile } from '@/lib/actions/profiles';
import { Header } from '@/components/layout/header';
import { ProfileForm } from '@/components/profiles/profile-form';
import { notFound } from 'next/navigation';

export default async function ProfileDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const profile = await getProfile(id);
  if (!profile) notFound();

  return (
    <>
      <Header title={profile.name} />
      <div className="mx-auto max-w-3xl p-6">
        <ProfileForm profile={profile} />
      </div>
    </>
  );
}
