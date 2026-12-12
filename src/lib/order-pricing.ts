import { evaluateCoupon, getPublicCatalogProducts } from '@/lib/inventory-store';

export async function calculateValidatedOrderPricing(
  requestedItems: { id: string; quantity: number }[],
  couponCode?: string,
  enforceStock = true
) {
  const catalog = await getPublicCatalogProducts();
  let hasColdChain = false;
  let hasRxRequired = false;

  const lineItems = requestedItems.map((reqItem) => {
    const product = catalog.find((p) => p.id === reqItem.id);
    if (!product) {
      throw new Error(`Unknown product: ${reqItem.id}`);
    }
    if (enforceStock && (product.stockQty ?? 0) < reqItem.quantity) {
      throw new Error(
        product.stockQty <= 0
          ? `${product.name} is currently out of stock.`
          : `Only ${product.stockQty} unit(s) left for ${product.name}.`
      );
    }
    if (product.coldChain) hasColdChain = true;
    if (product.prescriptionRequired) hasRxRequired = true;

    return {
      id: product.id,
      name: product.name,
      quantity: reqItem.quantity,
      unitPrice: product.price,
      lineTotal: product.price * reqItem.quantity,
    };
  });

  const subtotalAmount = lineItems.reduce((sum, line) => sum + line.lineTotal, 0);
  let discountAmount = 0;
  let appliedCoupon: string | undefined;

  if (couponCode && couponCode.trim()) {
    const couponCheck = await evaluateCoupon(couponCode, subtotalAmount);
    if (couponCheck.valid) {
      discountAmount = couponCheck.discountAmount;
      appliedCoupon = couponCheck.code;
    }
  }

  const totalAmount = Math.max(1, subtotalAmount - discountAmount);
  return {
    lineItems,
    subtotalAmount,
    discountAmount,
    appliedCoupon,
    totalAmount,
    hasColdChain,
    hasRxRequired,
  };
}
