'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/components/providers/AuthProvider';

import { LoginForm } from '@/components/auth/LoginForm';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';

export default function LoginPage() {
  const { user, loading } = useAuth();
  const router = useRouter();

  // Prevent UI flicker until auth state is checked
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    if (!loading) {
      if (user) {
        // Redirect logged-in user
        router.push(user.role === 'admin' ? '/admin' : '/');
      } else {
        setIsReady(true); // Safe to show login form
      }
    }
  }, [user, loading, router]);

  // Show loading screen while auth is being validated
  if (loading || !isReady) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p>Loading...</p>
      </div>
    );
  }

  // Show login form only when no user is logged in
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      <Header />

      <main className="flex items-center justify-center py-16 px-4">
        <div className="w-full max-w-md">
          <LoginForm />
        </div>
      </main>

      <Footer />
    </div>
  );
}
