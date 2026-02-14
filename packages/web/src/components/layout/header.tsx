import { auth, signOut } from '@/lib/auth';
import { LogOut } from 'lucide-react';

export async function Header({ title }: { title: string }) {
  const session = await auth();

  return (
    <header className="flex h-14 items-center justify-between border-b border-zinc-800 px-6">
      <h1 className="text-lg font-semibold text-white">{title}</h1>
      <div className="flex items-center gap-3">
        {session?.user && (
          <>
            <span className="text-sm text-zinc-400">{session.user.name || session.user.email}</span>
            {session.user.image && (
              <img
                src={session.user.image}
                alt=""
                className="h-7 w-7 rounded-full"
              />
            )}
            <form
              action={async () => {
                'use server';
                await signOut({ redirectTo: '/login' });
              }}
            >
              <button
                type="submit"
                className="rounded-lg p-1.5 text-zinc-400 transition hover:bg-zinc-800 hover:text-zinc-200"
                title="Sign out"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </form>
          </>
        )}
      </div>
    </header>
  );
}
