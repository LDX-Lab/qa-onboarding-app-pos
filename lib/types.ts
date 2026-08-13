export type Product = {
  id: string;
  name: string;
  category: string;
  price: number;
  stock: number;
  glyph: string;
  color: string;
  description: string;
};

export type Category = {
  slug: string;
  label: string;
};

export type DiscountKind = "percent" | "amount";

export type Discount = {
  code: string;
  label: string;
  kind: DiscountKind;
  value: number;
  status: string;
  expiresAt?: string;
  validUntil?: string;
};

export type AppliedDiscount = {
  code: string;
  label: string;
  kind: DiscountKind;
  value: number;
};

export type CartItem = {
  productId: string;
  name: string;
  price: number;
  quantity: number;
};

export type PaymentMethod = "efectivo" | "tarjeta";

export type Customer = {
  name: string;
  email: string;
  phone: string;
};

export type Totals = {
  subtotal: number;
  tax: number;
  discountAmount: number;
  total: number;
};

export type Order = {
  id: string;
  number: string;
  createdAt: string;
  customer: Customer;
  paymentMethod: PaymentMethod;
  items: CartItem[];
  discountCode: string | null;
  totals: Totals;
  cashier: string | null;
};

export type SessionUser = {
  email: string;
  name: string;
  role: string;
};
