import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/db/mongoose';
import { resetPasswordSchema } from '@/lib/validation/auth';
import { getUserByPasswordResetToken, hashPassword, clearPasswordResetToken } from '@/services/user.service';
import { User } from '@/lib/db/models';

export async function POST(request: NextRequest) {
  try {
    await connectDB();
    const body = await request.json();
    const validation = resetPasswordSchema.safeParse(body);
    
    if (!validation.success) {
      return NextResponse.json(
        { error: 'Validation failed', details: validation.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const { token, password } = validation.data;
    const user = await getUserByPasswordResetToken(token);

    if (!user) {
      return NextResponse.json(
        { error: 'Invalid or expired reset token' },
        { status: 400 }
      );
    }

    const passwordHash = await hashPassword(password);
    await User.findByIdAndUpdate(user._id, { passwordHash });
    await clearPasswordResetToken(user._id.toString());

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Reset password error:', error);
    return NextResponse.json(
      { error: 'Failed to reset password' },
      { status: 500 }
    );
  }
}