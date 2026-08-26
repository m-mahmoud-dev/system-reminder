import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth/middleware';
import { updateCategorySchema, deleteCategorySchema } from '@/lib/validation/category';
import { updateCategory, deleteCategory } from '@/services/category.service';
import { TokenPayload } from '@/lib/auth/session';

type AuthRequest = NextRequest & { user: TokenPayload };

function getCategoryId(request: NextRequest): string {
  const pathname = request.nextUrl.pathname;
  const parts = pathname.split('/');
  return parts[parts.length - 1];
}

async function patchHandler(request: AuthRequest) {
  try {
    const id = getCategoryId(request);
    const body = await request.json();
    const validation = updateCategorySchema.safeParse({ ...body, id });
    
    if (!validation.success) {
      return NextResponse.json(
        { error: 'Validation failed', details: validation.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const category = await updateCategory(id, request.user.userId, validation.data);
    
    if (!category) {
      return NextResponse.json(
        { error: 'Category not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({ category });
  } catch (error) {
    console.error('Update category error:', error);
    return NextResponse.json(
      { error: 'Failed to update category' },
      { status: 500 }
    );
  }
}

async function deleteHandler(request: AuthRequest) {
  try {
    const id = getCategoryId(request);
    const validation = deleteCategorySchema.safeParse({ id });
    
    if (!validation.success) {
      return NextResponse.json(
        { error: 'Validation failed', details: validation.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const deleted = await deleteCategory(id, request.user.userId);
    
    if (!deleted) {
      return NextResponse.json(
        { error: 'Category not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Delete category error:', error);
    return NextResponse.json(
      { error: 'Failed to delete category' },
      { status: 500 }
    );
  }
}

export const PATCH = requireAuth(patchHandler);
export const DELETE = requireAuth(deleteHandler);