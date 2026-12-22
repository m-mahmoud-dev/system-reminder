import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/db/mongoose';
import { loginSchema } from '@/lib/validation/auth';
import { verifyUserCredentials } from '@/services/user.service';
import { createAccessToken, createRefreshToken, setRefreshTokenCookie, setAccessTokenCookie } from '@/lib/auth/session';

export async function POST(request: NextRequest) {
  try {
    await connectDB();
    const body = await request.json();
    const validation = loginSchema.safeParse(body);
    
    if (!validation.success) {
      return NextResponse.json(
        { error: 'Validation failed', details: validation.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const { email, password } = validation.data;

    const user = await verifyUserCredentials(email, password);
    if (!user) {
      return NextResponse.json(
        { error: 'Invalid email or password' },
        { status: 401 }
      );
    }

    const userId = (user._id as unknown as { toString(): string }).toString();
    const tokenPayload = {
      userId,
      email: user.email,
      plan: user.plan,
    };

    const accessToken = await createAccessToken(tokenPayload);
    const refreshToken = await createRefreshToken(tokenPayload);
    setRefreshTokenCookie(refreshToken);
    setAccessTokenCookie(accessToken);

    return NextResponse.json({
      user: {
        id: userId,
        email: user.email,
        name: user.name,
        timezone: user.timezone,
        plan: user.plan,
      },
      accessToken,
    });
  } catch (error) {
    console.error('Login error:', error);
    return NextResponse.json(
      { error: 'Login failed' },
      { status: 500 }
    );
  }
}