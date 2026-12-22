'use client';

import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { updateProfileSchema, UpdateProfileInput } from '@/lib/validation/auth';
import { IANA_TIMEZONES } from '@/lib/utils/date';
import { useAuth } from '@/hooks/useAuth';
import { useRouter } from 'next/navigation';
import { Loader2, Save } from 'lucide-react';

export default function ProfileSettingsPage() {
  const router = useRouter();
  const { user, updateProfile, changePassword, isLoading: authLoading } = useAuth();
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [activeTab, setActiveTab] = useState<'profile' | 'password'>('profile');

  const profileForm = useForm<UpdateProfileInput>({
    resolver: zodResolver(updateProfileSchema),
    defaultValues: {
      name: user?.name || '',
      avatar: user?.avatar || '',
      timezone: user?.timezone || 'UTC',
    },
  });

  // The user arrives after the first render.
  useEffect(() => {
    if (user) {
      profileForm.reset({ name: user.name, avatar: user.avatar || '', timezone: user.timezone });
    }
  }, [user, profileForm]);

  const passwordForm = useForm<{ currentPassword: string; newPassword: string; confirmPassword: string }>({
    defaultValues: { currentPassword: '', newPassword: '', confirmPassword: '' },
  });

  const handleProfileSubmit = profileForm.handleSubmit(async (data) => {
    try {
      await updateProfile(data);
      setMessage({ type: 'success', text: 'Profile updated successfully' });
      router.refresh();
    } catch (error) {
      setMessage({ type: 'error', text: error instanceof Error ? error.message : 'Failed to update profile' });
    }
  });

  const handlePasswordSubmit = passwordForm.handleSubmit(async (data) => {
    if (data.newPassword !== data.confirmPassword) {
      setMessage({ type: 'error', text: 'Passwords do not match' });
      return;
    }
    try {
      await changePassword(data.currentPassword, data.newPassword);
      setMessage({ type: 'success', text: 'Password changed successfully' });
      passwordForm.reset();
    } catch (error) {
      setMessage({ type: 'error', text: error instanceof Error ? error.message : 'Failed to change password' });
    }
  });

  return (
    <div className="space-y-6">
      <div className="flex border-b">
        {(['profile', 'password'] as const).map((tab) => (
          <Button
            key={tab}
            variant={activeTab === tab ? 'default' : 'ghost'}
            className="flex-1"
            onClick={() => setActiveTab(tab)}
          >
            {tab.charAt(0).toUpperCase() + tab.slice(1)}
          </Button>
        ))}
      </div>

      {message && (
        <div className={`p-4 rounded-lg ${message.type === 'success' ? 'bg-green-500/10 text-green-500' : 'bg-destructive/10 text-destructive'}`}>
          {message.text}
        </div>
      )}

      {activeTab === 'profile' && (
        <form onSubmit={handleProfileSubmit} className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="name">Name</Label>
            <Input
              id="name"
              {...profileForm.register('name')}
              disabled={authLoading}
            />
            {profileForm.formState.errors.name && (
              <p className="text-sm text-destructive">{profileForm.formState.errors.name.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="avatar">Avatar URL</Label>
            <Input
              id="avatar"
              placeholder="https://example.com/avatar.png"
              {...profileForm.register('avatar')}
              disabled={authLoading}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="timezone">Timezone</Label>
            <Select
              value={profileForm.watch('timezone')}
              onValueChange={(value) => profileForm.setValue('timezone', value)}
              disabled={authLoading}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select timezone" />
              </SelectTrigger>
              <SelectContent>
                {IANA_TIMEZONES.map((tz) => (
                  <SelectItem key={tz} value={tz}>
                    {tz}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex justify-end">
            <Button type="submit" disabled={authLoading}>
              <Save className="h-4 w-4 mr-2" />
              Save Changes
            </Button>
          </div>
        </form>
      )}

      {activeTab === 'password' && (
        <form onSubmit={handlePasswordSubmit} className="space-y-6 max-w-md">
          <div className="space-y-2">
            <Label htmlFor="currentPassword">Current Password</Label>
            <Input
              id="currentPassword"
              type="password"
              {...passwordForm.register('currentPassword')}
              disabled={authLoading}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="newPassword">New Password</Label>
            <Input
              id="newPassword"
              type="password"
              {...passwordForm.register('newPassword')}
              disabled={authLoading}
            />
            {passwordForm.formState.errors.newPassword && (
              <p className="text-sm text-destructive">{passwordForm.formState.errors.newPassword.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="confirmPassword">Confirm New Password</Label>
            <Input
              id="confirmPassword"
              type="password"
              {...passwordForm.register('confirmPassword')}
              disabled={authLoading}
            />
          </div>

          <div className="flex justify-end">
            <Button type="submit" disabled={authLoading}>
              <Save className="h-4 w-4 mr-2" />
              Change Password
            </Button>
          </div>
        </form>
      )}
    </div>
  );
}