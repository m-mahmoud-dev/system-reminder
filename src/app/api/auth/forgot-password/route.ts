import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/db/mongoose';
import { forgotPasswordSchema } from '@/lib/validation/auth';
import { getUserByEmail, setPasswordResetToken } from '@/services/user.service';
import crypto from 'crypto';

export async function POST(request: NextRequest) {
  try {
    await connectDB();
    const body = await request.json();
    const validation = forgotPasswordSchema.safeParse(body);
    
    if (!validation.success) {
      return NextResponse.json(
        { error: 'Validation failed', details: validation.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const { email } = validation.data;
    const user = await getUserByEmail(email);

    if (user) {
      const token = crypto.randomBytes(32).toString('hex');
      const expires = new Date(Date.now() + 60 * 60 * 1000); // 1 hour
      await setPasswordResetToken(user._id.toString(), token, expires);
      
      // TODO: Send email with reset link. Until then the link is only printed in development.
      if (process.env.NODE_ENV !== 'production') {
        console.log(`Password reset link: /auth/reset-password?token=${token}`);
      }
    }

    return NextResponse.json({ 
      success: true, 
      message: 'If the email exists, a reset link has been sent' 
    });
  } catch (error) {
    console.error('Forgot password error:', error);
    return NextResponse.json(
      { error: 'Failed to process request' },
      { status: 500 }
    );
  }
}