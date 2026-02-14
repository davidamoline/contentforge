import { Header } from '@/components/layout/header';
import { ProfileForm } from '@/components/profiles/profile-form';

export default function NewProfilePage() {
  return (
    <>
      <Header title="New Profile" />
      <div className="mx-auto max-w-3xl p-6">
        <ProfileForm />
      </div>
    </>
  );
}
