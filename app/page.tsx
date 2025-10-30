'use client';
import Link from 'next/link';
import { Button } from '@/components/ui/button'; // We'll add this component next
import { SignedIn, SignedOut, SignInButton, UserButton, RedirectToSignIn } from '@clerk/nextjs';
import { useUser } from '@clerk/nextjs';

export default function Home() {
  const { isLoaded, isSignedIn } = useUser();

  if (!isLoaded) return <div>Loading...</div>;

  return (
    <main className="min-h-screen bg-gradient-to-br from-purple-900 via-black to-pink-900 text-white">
      <nav className="p-6 flex justify-between items-center">
        <h1 className="text-3xl font-bold">EchoLoop</h1>
        <div>
          <SignedOut>
            <SignInButton mode="modal">
              <Button variant="secondary">Sign In</Button>
            </SignInButton>
          </SignedOut>
          <SignedIn>
            <UserButton />
          </SignedIn>
        </div>
      </nav>

      <section className="text-center py-32 px-6">
        <h2 className="text-6xl font-extrabold mb-6">
          Record. Remix. <span className="text-pink-400">Loop.</span>
        </h2>
        <p className="text-xl mb-10 max-w-2xl mx-auto">
          Start a sound. Pass it on. Watch it evolve into something legendary.
        </p>
        <SignedIn>
          <Link href="/create">
            <Button size="lg" className="text-lg px-8 py-6">
              Start Your First Loop
            </Button>
          </Link>
        </SignedIn>
        <SignedOut>
          <SignInButton mode="redirect">
            <Button size="lg" className="text-lg px-8 py-6">
              Get Started Free
            </Button>
          </SignInButton>
        </SignedOut>
      </section>
    </main>
  );
}
