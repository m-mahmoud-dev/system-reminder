import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth/middleware';
import { createCategorySchema } from '@/lib/validation/category';
import { getCategories, createCategory, seedDefaultCategories } from '@/services/category.service';
import { TokenPayload } from '@/lib/auth/session';

type AuthRequest = NextRequest & { user: TokenPayload };

async function getHandler(request: AuthRequest) {
  try {
    const categories = await getCategories(request.user.userId);
    return NextResponse.json({ categories });
  } catch (error) {
    console.error('Get categories error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch categories' },
      { status: 500 }
    );
  }
}

async function postHandler(request: AuthRequest) {
  try {
    const body = await request.json();
    const validation = createCategorySchema.safeParse(body);
    
    if (!validation.success) {
      return NextResponse.json(
        { error: 'Validation failed', details: validation.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const category = await createCategory(request.user.userId, validation.data);
    return NextResponse.json({ category }, { status: 201 });
  } catch (error) {
    console.error('Create category error:', error);
    if (error instanceof Error && error.message.includes('duplicate key')) {
      return NextResponse.json(
        { error: 'Category with this name already exists' },
        { status: 409 }
      );
    }
    return NextResponse.json(
      { error: 'Failed to create category' },
      { status: 500 }
    );
  }
}

export const GET = requireAuth(getHandler);
export const POST = requireAuth(postHandler);