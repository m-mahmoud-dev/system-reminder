'use client';

import { useState, useEffect } from 'react';
import { Check, X, Crown, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { useSubscription } from '@/hooks/useSubscription';
import { cn } from '@/lib/utils/cn';

const PLAN_FEATURES = {
  free: [
    { name: 'Up to 50 events', included: true },
    { name: '1 reminder per event', included: true },
    { name: 'Up to 5 recurring events', included: true },
    { name: 'Basic calendar views', included: true },
    { name: 'Event search & filters', included: true },
    { name: 'In-app notifications', included: true },
    { name: 'Email notifications', included: false },
    { name: 'Push notifications', included: false },
    { name: 'Advanced recurring patterns', included: false },
    { name: 'AI scheduling assistant', included: false },
    { name: 'Priority support', included: false },
  ],
  pro: [
    { name: 'Unlimited events', included: true },
    { name: 'Up to 10 reminders per event', included: true },
    { name: 'Unlimited recurring events', included: true },
    { name: 'All calendar views (month, week, day)', included: true },
    { name: 'Advanced search & filters', included: true },
    { name: 'In-app notifications', included: true },
    { name: 'Email notifications', included: true },
    { name: 'Push notifications', included: true },
    { name: 'Advanced recurring patterns', included: true },
    { name: 'AI scheduling assistant', included: true },
    { name: 'Priority support', included: true },
  ],
};

export default function SubscriptionSettingsPage() {
  const { plan, limits, isLoading, fetchSubscription } = useSubscription();
  const [currentPlan, setCurrentPlan] = useState<'free' | 'pro'>('free');

  useEffect(() => {
    fetchSubscription();
  }, [fetchSubscription]);

  useEffect(() => {
    setCurrentPlan(plan);
  }, [plan]);

  const handleUpgrade = async () => {
    // TODO: Integrate with Stripe Checkout
    alert('Stripe integration coming soon!');
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        {[...Array(2)].map((_, i) => (
          <Card key={i} className="animate-pulse">
            <CardContent className="p-6 h-40" />
          </Card>
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Current Plan: {currentPlan === 'pro' ? 'Pro' : 'Free'}</h2>
        <p className="text-muted-foreground">
          {currentPlan === 'pro' 
            ? 'Enjoying all Pro features!' 
            : 'Upgrade to Pro for unlimited events and advanced features.'}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {(['free', 'pro'] as const).map((planType) => (
          <Card
            key={planType}
            className={cn(
              'relative',
              currentPlan === planType && 'ring-2 ring-primary'
            )}
          >
            {currentPlan === planType && (
              <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                <span className="bg-primary text-primary-foreground text-xs font-medium px-2 py-1 rounded-full">
                  Current Plan
                </span>
              </div>
            )}
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2">
                  {planType === 'pro' && <Crown className="h-5 w-5 text-amber-500" />}
                  {planType.charAt(0).toUpperCase() + planType.slice(1)}
                </CardTitle>
                {planType === 'pro' && (
                  <span className="text-3xl font-bold">$9<span className="text-sm font-normal">/month</span></span>
                )}
              </div>
              <CardDescription>
                {planType === 'free' ? 'Perfect for personal use' : 'For power users and teams'}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="space-y-3">
                {PLAN_FEATURES[planType].map((feature, index) => (
                  <li key={index} className="flex items-center gap-3">
                    {feature.included ? (
                      <Check className="h-5 w-5 text-green-500 flex-shrink-0" />
                    ) : (
                      <X className="h-5 w-5 text-muted-foreground flex-shrink-0" />
                    )}
                    <span className={cn('text-sm', !feature.included && 'text-muted-foreground')}>
                      {feature.name}
                    </span>
                  </li>
                ))}
              </ul>
              <Button
                className="w-full mt-6"
                variant={currentPlan === planType ? 'outline' : 'default'}
                onClick={handleUpgrade}
                disabled={currentPlan === planType}
              >
                {currentPlan === planType ? 'Current Plan' : planType === 'pro' ? 'Upgrade to Pro' : 'Downgrade'}
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>

      {currentPlan === 'pro' && (
        <Card className="border-amber-500/50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-amber-500" />
              Pro Benefits Active
            </CardTitle>
            <CardDescription>Your subscription includes all premium features</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
              <div className="p-4 bg-amber-500/10 rounded-lg">
                <p className="text-2xl font-bold text-amber-500">∞</p>
                <p className="text-sm text-muted-foreground">Events</p>
              </div>
              <div className="p-4 bg-amber-500/10 rounded-lg">
                <p className="text-2xl font-bold text-amber-500">10</p>
                <p className="text-sm text-muted-foreground">Reminders/Event</p>
              </div>
              <div className="p-4 bg-amber-500/10 rounded-lg">
                <p className="text-2xl font-bold text-amber-500">✓</p>
                <p className="text-sm text-muted-foreground">Email & Push</p>
              </div>
              <div className="p-4 bg-amber-500/10 rounded-lg">
                <p className="text-2xl font-bold text-amber-500">AI</p>
                <p className="text-sm text-muted-foreground">Scheduling</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Usage Limits</CardTitle>
          <CardDescription>Your current usage against plan limits</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {Object.entries(limits).map(([key, value]) => (
              <div key={key} className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground capitalize">{key.replace(/([A-Z])/g, ' $1')}</span>
                <span className="font-medium">{value === -1 ? 'Unlimited' : value}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}