import { revalidatePath } from 'next/cache';
import { NextResponse } from 'next/server';
import { getAdminSession } from '@/lib/admin-auth';
import { deleteAdminProduct, patchAdminProduct } from '@/lib/inventory-store';
import type { StoreProduct } from '@/lib/store-catalog';

export async function PATCH(
  request: Request,
  context: { params: Promise<{ productId: string }> }
) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { productId } = await context.params;
    const body = (await request.json()) as Partial<StoreProduct>;
    const updated = await patchAdminProduct(productId, body);
    if (!updated) {
      return NextResponse.json({ error: 'Product not found' }, { status: 404 });
    }

    revalidatePath('/');
    revalidatePath('/marketplace');
    revalidatePath(`/products/${productId}`);

    return NextResponse.json({ success: true, product: updated });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to update product' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ productId: string }> }
) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { productId } = await context.params;
  const deleted = await deleteAdminProduct(productId);
  if (!deleted) {
    return NextResponse.json({ error: 'Product not found' }, { status: 404 });
  }

  revalidatePath('/');
  revalidatePath('/marketplace');

  return NextResponse.json({ success: true });
}
