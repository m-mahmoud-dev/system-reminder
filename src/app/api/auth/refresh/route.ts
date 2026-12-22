import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/db/mongoose';
import { getRefreshTokenFromCookie, verifyRefreshToken, createAccessToken, createRefreshToken, setRefreshTokenCookie, setAccessTokenCookie, clearRefreshTokenCookie } from '@/lib/auth/session';
import { getUserById } from '@/services/user.service';

export async function POST(request: NextRequest) {
  const refreshToken = getRefreshTokenFromCookie();
  
  if (!refreshToken) {
    return NextResponse.json(
      { error: 'No refresh token' },
      { status: 401 }
    );
  }

  const payload = await verifyRefreshToken(refreshToken);
  if (!payload || payload.type !== 'refresh') {
    clearRefreshTokenCookie();
    return NextResponse.json(
      { error: 'Invalid refresh token' },
      { status: 401 }
    );
  }

  await connectDB();
  const user = await getUserById(payload.userId);
  if (!user) {
    clearRefreshTokenCookie();
    return NextResponse.json(
      { error: 'User not found' },
      { status: 401 }
    );
  }

  const tokenPayload = {
    userId: user._id.toString(),
    email: user.email,
    plan: user.plan,
  };

  const accessToken = await createAccessToken(tokenPayload);
  const newRefreshToken = await createRefreshToken(tokenPayload);
  setRefreshTokenCookie(newRefreshToken);
  setAccessTokenCookie(accessToken);

  return NextResponse.json({ accessToken });
}