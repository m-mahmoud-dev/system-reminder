'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { resetPasswordSchema, ResetPasswordInput } from '@/lib/validation/auth';
import { useEffect, useState } from 'react';
import { ArrowLeft } from 'lucide-react';

export default function ResetPasswordPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get('token');
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [validToken, setValidToken] = useState(true);

  const form = useForm<ResetPasswordInput>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { token: token || '', password: '' },
  });

  useEffect(() => {
    if (!token) {
      setValidToken(false);
      setMessage('Invalid or missing reset token');
    }
  }, [token]);

  const onSubmit = form.handleSubmit(async (data) => {
    if (!validToken) return;
    
    setIsLoading(true);
    setMessage(null);
    
    try {
      const response = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Failed to reset password');
      }

      setMessage('Password reset successfully. Redirecting to login...');
      setTimeout(() => router.push('/auth/login'), 2000);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Failed to reset password');
    } finally {
      setIsLoading(false);
    }
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <Button variant="ghost" size="icon" onClick={() => router.push('/auth/login')}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
      </div>

      <div>
        <h1 className="text-2xl font-bold">Reset password</h1>
        <p className="text-muted-foreground mt-1">Enter your new password below</p>
      </div>

      {!validToken ? (
        <div className="text-center text-destructive">
          <p>Invalid or expired reset link</p>
          <Link href="/auth/forgot-password" className="text-primary hover:underline mt-2 inline-block">
            Request a new link
          </Link>
        </div>
      ) : (
        <form onSubmit={onSubmit} className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="password">New password</Label>
            <Input
              id="password"
              type="password"
              placeholder="•••••••• (min 8 characters)"
              {...form.register('password')}
              disabled={isLoading}
            />
            {form.formState.errors.password && (
              <p className="text-sm text-destructive">{form.formState.errors.password.message}</p>
            )}
          </div>

          <Input type="hidden" {...form.register('token')} />

          {message && (
            <p className={`text-sm text-center ${message.includes('successfully') ? 'text-green-500' : 'text-destructive'}`}>
              {message}
            </p>
          )}

          <Button type="submit" className="w-full" disabled={isLoading || !validToken}>
            {isLoading ? 'Resetting...' : 'Reset password'}
          </Button>
        </form>
      )}

      <p className="text-center text-sm text-muted-foreground">
        Remember your password?{' '}
        <Link href="/auth/login" className="text-primary hover:underline font-medium">
          Sign in
        </Link>
      </p>
    </div>
  );
}