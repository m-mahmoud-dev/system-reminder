import { NextResponse } from 'next/server';
import { clearAccessTokenCookie, clearRefreshTokenCookie } from '@/lib/auth/session';

export async function POST() {
  clearAccessTokenCookie();
  clearRefreshTokenCookie();
  return NextResponse.json({ success: true });
}