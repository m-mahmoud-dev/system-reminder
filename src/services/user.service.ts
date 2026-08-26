import { User, IUser } from '@/lib/db/models';
import { hashPassword, verifyPassword } from '@/lib/auth';
import { UpdateProfileInput, ChangePasswordInput } from '@/lib/validation/auth';
import mongoose from 'mongoose';

interface LeanUser extends Omit<IUser, '_id'> {
  _id: mongoose.Types.ObjectId;
}

export { hashPassword } from '@/lib/auth';

export async function createUser(data: {
  email: string;
  password: string;
  name: string;
  timezone?: string;
}): Promise<IUser> {
  const passwordHash = await hashPassword(data.password);
  
  const user = await User.create({
    email: data.email.toLowerCase(),
    passwordHash,
    name: data.name,
    timezone: data.timezone || 'UTC',
    plan: 'free',
    emailVerified: false,
  });

  return user;
}

export async function getUserByEmail(email: string): Promise<LeanUser | null> {
  return User.findOne({ email: email.toLowerCase() }).lean<LeanUser>();
}

export async function getUserById(id: string): Promise<LeanUser | null> {
  return User.findById(id).lean<LeanUser>();
}

export async function verifyUserCredentials(email: string, password: string): Promise<LeanUser | null> {
  const user = await User.findOne({ email: email.toLowerCase() });
  if (!user) return null;

  const isValid = await verifyPassword(password, user.passwordHash);
  if (!isValid) return null;

  return user;
}

export async function updateUserProfile(userId: string, data: UpdateProfileInput): Promise<LeanUser | null> {
  const updateData: Partial<IUser> = {};
  
  if (data.name !== undefined) updateData.name = data.name;
  if (data.avatar !== undefined) updateData.avatar = data.avatar || undefined;
  if (data.timezone !== undefined) updateData.timezone = data.timezone;

  return User.findByIdAndUpdate(userId, updateData, { new: true }).lean<LeanUser>();
}

export async function changeUserPassword(userId: string, data: ChangePasswordInput): Promise<boolean> {
  const user = await User.findById(userId);
  if (!user) return false;

  const isValid = await verifyPassword(data.currentPassword, user.passwordHash);
  if (!isValid) return false;

  user.passwordHash = await hashPassword(data.newPassword);
  await user.save();
  return true;
}

export async function setEmailVerified(userId: string): Promise<void> {
  await User.findByIdAndUpdate(userId, { emailVerified: true });
}

export async function setPasswordResetToken(userId: string, token: string, expires: Date): Promise<void> {
  await User.findByIdAndUpdate(userId, {
    passwordResetToken: token,
    passwordResetExpires: expires,
  });
}

export async function clearPasswordResetToken(userId: string): Promise<void> {
  await User.findByIdAndUpdate(userId, {
    passwordResetToken: null,
    passwordResetExpires: null,
  });
}

export async function getUserByPasswordResetToken(token: string): Promise<LeanUser | null> {
  return User.findOne({
    passwordResetToken: token,
    passwordResetExpires: { $gt: new Date() },
  }).lean<LeanUser>();
}