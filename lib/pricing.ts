import type { AppliedDiscount, CartItem, Totals } from "./types";

export const TAX_RATE = 0.13;

function round2(value: number) {
  return Math.round(value * 100) / 100;
}

export function lineTotal(item: CartItem) {
  return round2(item.price * item.quantity);
}

export function computeTotals(
  items: CartItem[],
  discount: AppliedDiscount | null
): Totals {
  const subtotal = round2(
    items.reduce((acc, item) => acc + item.price * item.quantity, 0)
  );
  const tax = round2(subtotal * TAX_RATE);
  const payable = round2(subtotal + tax);

  let discountAmount = 0;
  if (discount) {
    discountAmount =
      discount.kind === "amount"
        ? Math.min(discount.value, payable)
        : round2(payable * (discount.value / 100));
  }

  return {
    subtotal,
    tax,
    discountAmount,
    total: round2(payable - discountAmount),
  };
}

const currency = new Intl.NumberFormat("es-CR", {
  style: "currency",
  currency: "CRC",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export function formatMoney(value: number) {
  return currency.format(value);
}
