import { Metadata } from 'next';
import Link from 'next/link';
import { Suspense } from 'react';

export const metadata: Metadata = {
  title: 'Authentication',
};

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-muted/30 px-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-2 font-semibold text-xl">
            <div className="w-10 h-10 rounded-lg bg-primary flex items-center justify-center">
              <span className="text-primary-foreground font-bold">ER</span>
            </div>
            <span>EventReminder</span>
          </Link>
        </div>
        <div className="bg-card border rounded-lg p-6 shadow-sm">
          {/* The forms read the address bar, which the build can't know. */}
          <Suspense>{children}</Suspense>
        </div>
        <p className="text-center text-sm text-muted-foreground mt-6">
          &copy; {new Date().getFullYear()} Event Reminder System
        </p>
      </div>
    </div>
  );
}