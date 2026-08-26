import { NextRequest, NextResponse } from 'next/server';
import { registerSchema } from '@/lib/validation/auth';
import { createUser, getUserByEmail } from '@/services/user.service';
import { createAccessToken, createRefreshToken, setRefreshTokenCookie } from '@/lib/auth/session';
import { seedDefaultCategories } from '@/services/category.service';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const validation = registerSchema.safeParse(body);
    
    if (!validation.success) {
      return NextResponse.json(
        { error: 'Validation failed', details: validation.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const { email, password, name, timezone } = validation.data;

    const existingUser = await getUserByEmail(email);
    if (existingUser) {
      return NextResponse.json(
        { error: 'Email already registered' },
        { status: 409 }
      );
    }

    const user = await createUser({ email, password, name, timezone });
    const userId = (user._id as unknown as { toString(): string }).toString();
    await seedDefaultCategories(userId);
    const tokenPayload = {
      userId,
      email: user.email,
      plan: user.plan,
    };

    const accessToken = await createAccessToken(tokenPayload);
    const refreshToken = await createRefreshToken(tokenPayload);
    setRefreshTokenCookie(refreshToken);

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
    console.error('Registration error:', error);
    return NextResponse.json(
      { error: 'Registration failed' },
      { status: 500 }
    );
  }
}