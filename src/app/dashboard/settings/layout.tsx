'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { User, Bell, CreditCard, LayoutDashboard } from 'lucide-react';
import { cn } from '@/lib/utils/cn';

const settingsNav = [
  { name: 'Profile', href: '/dashboard/settings', icon: User },
  { name: 'Notifications', href: '/dashboard/settings/notifications', icon: Bell },
  { name: 'Subscription', href: '/dashboard/settings/subscription', icon: CreditCard },
];

export default function SettingsLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Settings</h1>
        <p className="text-muted-foreground">Manage your account settings</p>
      </div>

      <div className="flex flex-col lg:flex-row gap-6">
        <nav className="lg:w-48 flex-shrink-0">
          <ul className="space-y-1">
            {settingsNav.map((item) => {
              const isActive = pathname === item.href || pathname.startsWith(item.href + '/');
              const Icon = item.icon;
              return (
                <li key={item.name}>
                  <Link
                    href={item.href}
                    className={cn(
                      'flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors',
                      isActive
                        ? 'bg-primary text-primary-foreground'
                        : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
                    )}
                  >
                    <Icon className="h-5 w-5 flex-shrink-0" />
                    {item.name}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="flex-1 bg-card border rounded-lg p-6">
          {children}
        </div>
      </div>
    </div>
  );
}