import { NextResponse } from 'next/server';
import { clearRefreshTokenCookie } from '@/lib/auth/session';

export async function POST() {
  clearRefreshTokenCookie();
  return NextResponse.json({ success: true });
}