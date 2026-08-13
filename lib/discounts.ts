import discountsData from "@/data/discounts.json";
import type { AppliedDiscount, Discount } from "./types";

export const DISCOUNTS = discountsData as Discount[];

export type DiscountResult =
  | { ok: true; discount: AppliedDiscount; message: string }
  | { ok: false; message: string };

function normalize(code: string) {
  return code.trim().toUpperCase();
}

function isExpired(discount: Discount) {
  if (!discount.expiresAt) return false;
  const limit = new Date(`${discount.expiresAt}T23:59:59`);
  return limit.getTime() < Date.now();
}

export function validateDiscountCode(raw: string): DiscountResult {
  const code = normalize(raw);

  if (!code) {
    return { ok: false, message: "Ingrese un código de descuento." };
  }

  const found = DISCOUNTS.find((d) => normalize(d.code) === code);

  if (!found) {
    return { ok: false, message: `El código ${code} no existe.` };
  }

  if (isExpired(found)) {
    return { ok: false, message: `El código ${code} está vencido.` };
  }

  return {
    ok: true,
    discount: {
      code: found.code,
      label: found.label,
      kind: found.kind,
      value: found.value,
    },
    message: `Código ${found.code} aplicado: ${found.label}.`,
  };
}

export function publicDiscountCatalog() {
  return DISCOUNTS.map((d) => ({
    code: d.code,
    label: d.label,
    status: d.status,
  }));
}
