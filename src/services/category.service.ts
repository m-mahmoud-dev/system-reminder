import { Category, ICategory } from '@/lib/db/models';
import { CreateCategoryInput, UpdateCategoryInput } from '@/lib/validation/category';
import mongoose from 'mongoose';

export async function createCategory(userId: string, data: CreateCategoryInput): Promise<ICategory> {
  return Category.create({
    ...data,
    userId: new mongoose.Types.ObjectId(userId),
  });
}

export async function getCategories(userId: string): Promise<ICategory[]> {
  return Category.find({ userId }).sort({ name: 1 }).lean();
}

export async function getCategoryById(categoryId: string, userId: string): Promise<ICategory | null> {
  return Category.findOne({ _id: categoryId, userId }).lean();
}

export async function updateCategory(categoryId: string, userId: string, data: UpdateCategoryInput): Promise<ICategory | null> {
  return Category.findOneAndUpdate(
    { _id: categoryId, userId },
    data,
    { new: true }
  ).lean();
}

export async function deleteCategory(categoryId: string, userId: string): Promise<boolean> {
  const result = await Category.deleteOne({ _id: categoryId, userId });
  return result.deletedCount > 0;
}

export async function getDefaultCategories(): Promise<{ name: string; color: string }[]> {
  return [
    { name: 'Personal', color: '#3b82f6' },
    { name: 'Work', color: '#ef4444' },
    { name: 'Health', color: '#22c55e' },
    { name: 'Finance', color: '#f59e0b' },
    { name: 'Social', color: '#8b5cf6' },
    { name: 'General', color: '#6b7280' },
  ];
}

export async function seedDefaultCategories(userId: string): Promise<void> {
  const defaults = await getDefaultCategories();
  const existing = await Category.find({ userId }).select('name').lean();
  const existingNames = new Set(existing.map((c) => c.name.toLowerCase()));

  for (const cat of defaults) {
    if (!existingNames.has(cat.name.toLowerCase())) {
      await Category.create({
        userId: new mongoose.Types.ObjectId(userId),
        ...cat,
      });
    }
  }
}