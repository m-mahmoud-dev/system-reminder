'use client';

import { useState } from 'react';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Moon, Sun, Mail, Bell, Smartphone } from 'lucide-react';

export default function NotificationSettingsPage() {
  const [preferences, setPreferences] = useState({
    inApp: true,
    email: false,
    push: false,
    eventReminders: true,
    dailyDigest: false,
    weeklyDigest: false,
  });

  const togglePreference = (key: keyof typeof preferences) => {
    setPreferences((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Bell className="h-5 w-5" />
            Notification Channels
          </CardTitle>
          <CardDescription>Choose how you want to receive notifications</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Bell className="h-5 w-5 text-muted-foreground" />
              <div>
                <Label>In-app notifications</Label>
                <p className="text-sm text-muted-foreground">Receive notifications within the app</p>
              </div>
            </div>
            <Switch
              checked={preferences.inApp}
              onCheckedChange={() => togglePreference('inApp')}
              disabled
            />
          </div>

          <Separator />

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Mail className="h-5 w-5 text-muted-foreground" />
              <div>
                <Label>Email notifications</Label>
                <p className="text-sm text-muted-foreground">Receive email reminders (Pro only)</p>
              </div>
            </div>
            <Switch
              checked={preferences.email}
              onCheckedChange={() => togglePreference('email')}
              disabled
            />
          </div>

          <Separator />

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Smartphone className="h-5 w-5 text-muted-foreground" />
              <div>
                <Label>Push notifications</Label>
                <p className="text-sm text-muted-foreground">Receive push notifications on your device</p>
              </div>
            </div>
            <Switch
              checked={preferences.push}
              onCheckedChange={() => togglePreference('push')}
              disabled
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Bell className="h-5 w-5" />
            Event Reminders
          </CardTitle>
          <CardDescription>Configure default reminder behavior</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Bell className="h-5 w-5 text-muted-foreground" />
              <div>
                <Label>Event reminders</Label>
                <p className="text-sm text-muted-foreground">Get reminded before events start</p>
              </div>
            </div>
            <Switch
              checked={preferences.eventReminders}
              onCheckedChange={() => togglePreference('eventReminders')}
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Sun className="h-5 w-5" />
            Digest Emails
          </CardTitle>
          <CardDescription>Receive summary emails (Pro only)</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Sun className="h-5 w-5 text-muted-foreground" />
              <div>
                <Label>Daily digest</Label>
                <p className="text-sm text-muted-foreground">Morning summary of today's events</p>
              </div>
            </div>
            <Switch
              checked={preferences.dailyDigest}
              onCheckedChange={() => togglePreference('dailyDigest')}
              disabled
            />
          </div>

          <Separator />

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Moon className="h-5 w-5 text-muted-foreground" />
              <div>
                <Label>Weekly digest</Label>
                <p className="text-sm text-muted-foreground">Weekly overview of upcoming events</p>
              </div>
            </div>
            <Switch
              checked={preferences.weeklyDigest}
              onCheckedChange={() => togglePreference('weeklyDigest')}
              disabled
            />
          </div>
        </CardContent>
      </Card>

      <div className="p-4 bg-muted/50 rounded-lg text-sm text-muted-foreground">
        <p>Email and push notifications are available on the Pro plan. <a href="/dashboard/settings/subscription" className="text-primary hover:underline">Upgrade to Pro</a> to unlock these features.</p>
      </div>
    </div>
  );
}