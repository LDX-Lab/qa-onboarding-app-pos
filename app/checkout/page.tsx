"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { NoticeBar } from "@/components/NoticeBar";
import { publicDiscountCatalog, validateDiscountCode } from "@/lib/discounts";
import { computeTotals, formatMoney, TAX_RATE } from "@/lib/pricing";
import { usePosStore } from "@/lib/store";
import { useMounted } from "@/lib/useMounted";
import type { PaymentMethod } from "@/lib/types";

const PROMOS = publicDiscountCatalog();

type Errors = Partial<Record<"name" | "email" | "phone", string>>;

export default function CheckoutPage() {
  const router = useRouter();
  const mounted = useMounted();

  const items = usePosStore((state) => state.items);
  const discount = usePosStore((state) => state.discount);
  const applyDiscount = usePosStore((state) => state.applyDiscount);
  const clearDiscount = usePosStore((state) => state.clearDiscount);
  const placeOrder = usePosStore((state) => state.placeOrder);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("efectivo");
  const [code, setCode] = useState("");
  const [codeMessage, setCodeMessage] = useState<{
    ok: boolean;
    text: string;
  } | null>(null);
  const [errors, setErrors] = useState<Errors>({});

  const totals = computeTotals(items, discount);

  function validate(): Errors {
    const next: Errors = {};

    if (name.trim().length < 3) {
      next.name = "Ingrese el nombre completo del cliente.";
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) {
      next.email = "Ingrese un correo electrónico válido.";
    }
    if (phone.replace(/\D/g, "").length < 8) {
      next.phone = "El teléfono debe tener al menos 8 dígitos.";
    }

    return next;
  }

  function handleApplyCode() {
    const result = validateDiscountCode(code);

    if (result.ok) {
      applyDiscount(result.discount);
      setCodeMessage({ ok: true, text: result.message });
    } else {
      clearDiscount();
      setCodeMessage({ ok: false, text: result.message });
    }
  }

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();

    const found = validate();
    setErrors(found);

    if (Object.keys(found).length > 0) return;

    const order = placeOrder(
      { name: name.trim(), email: email.trim(), phone: phone.trim() },
      paymentMethod
    );

    router.push(`/order?n=${order.number}`);
  }

  if (!mounted) {
    return <p className="text-sm text-slate-500">Cargando checkout…</p>;
  }

  if (items.length === 0) {
    return (
      <section>
        <h1 className="mb-3 text-2xl font-semibold text-slate-900">Pago</h1>
        <div className="rounded-md border border-slate-200 bg-white p-6 text-center text-sm text-slate-600">
          No hay productos en el carrito.
          <Link
            href="/"
            className="ml-2 font-medium text-brand-600 hover:underline"
          >
            Volver al catálogo
          </Link>
        </div>
      </section>
    );
  }

  return (
    <section>
      <NoticeBar />

      <h1 className="mb-5 text-2xl font-semibold text-slate-900">Pago</h1>

      <form
        onSubmit={handleSubmit}
        data-testid="checkout-form"
        className="grid grid-cols-1 gap-4 lg:grid-cols-[1.2fr_1fr]"
      >
        <div className="space-y-4">
          <fieldset className="rounded-lg border border-slate-200 bg-white p-4">
            <legend className="px-1 text-sm font-semibold text-slate-900">
              Datos del cliente
            </legend>

            <div className="mt-2 space-y-3">
              <label className="block">
                <span className="text-xs font-medium text-slate-600">
                  Nombre
                </span>
                <input
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  data-testid="customer-name-input"
                  className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
                />
                {errors.name ? (
                  <span
                    data-testid="form-error-name"
                    className="mt-1 block text-xs text-rose-600"
                  >
                    {errors.name}
                  </span>
                ) : null}
              </label>

              <label className="block">
                <span className="text-xs font-medium text-slate-600">
                  Correo electrónico
                </span>
                <input
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  data-testid="customer-email-input"
                  className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
                />
                {errors.email ? (
                  <span
                    data-testid="form-error-email"
                    className="mt-1 block text-xs text-rose-600"
                  >
                    {errors.email}
                  </span>
                ) : null}
              </label>

              <label className="block">
                <span className="text-xs font-medium text-slate-600">
                  Teléfono
                </span>
                <input
                  value={phone}
                  onChange={(event) => setPhone(event.target.value)}
                  data-testid="customer-phone-input"
                  className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
                />
                {errors.phone ? (
                  <span
                    data-testid="form-error-phone"
                    className="mt-1 block text-xs text-rose-600"
                  >
                    {errors.phone}
                  </span>
                ) : null}
              </label>
            </div>
          </fieldset>

          <fieldset className="rounded-lg border border-slate-200 bg-white p-4">
            <legend className="px-1 text-sm font-semibold text-slate-900">
              Método de pago
            </legend>

            <div className="mt-2 flex gap-4 text-sm">
              {(["efectivo", "tarjeta"] as PaymentMethod[]).map((method) => (
                <label key={method} className="flex items-center gap-2">
                  <input
                    type="radio"
                    name="payment-method"
                    value={method}
                    checked={paymentMethod === method}
                    onChange={() => setPaymentMethod(method)}
                  />
                  <span className="capitalize">{method}</span>
                </label>
              ))}
            </div>

            {paymentMethod === "tarjeta" ? (
              <p className="mt-3 rounded border border-slate-200 bg-slate-50 p-2 text-xs text-slate-500">
                Terminal simulada: la transacción se aprueba automáticamente.
              </p>
            ) : null}
          </fieldset>

          <fieldset className="rounded-lg border border-slate-200 bg-white p-4">
            <legend className="px-1 text-sm font-semibold text-slate-900">
              Código de descuento
            </legend>

            <div className="mt-2 flex gap-2">
              <input
                value={code}
                onChange={(event) => setCode(event.target.value)}
                placeholder="Ej. SAVE10"
                className="flex-1 rounded-md border border-slate-300 px-3 py-2 text-sm uppercase"
              />
              <button
                type="button"
                onClick={handleApplyCode}
                className="rounded-md border border-brand-500 px-3 py-2 text-sm font-medium text-brand-700 hover:bg-brand-50"
              >
                Aplicar
              </button>
            </div>

            {codeMessage ? (
              <p
                className={`mt-2 text-xs ${
                  codeMessage.ok ? "text-emerald-700" : "text-rose-600"
                }`}
              >
                {codeMessage.text}
              </p>
            ) : null}

            <ul className="mt-3 space-y-1 text-xs text-slate-500">
              {PROMOS.map((promo) => (
                <li key={promo.code}>
                  <span className="font-mono">{promo.code}</span> — {promo.label}{" "}
                  <span
                    className={
                      promo.status === "vigente"
                        ? "text-emerald-600"
                        : "text-slate-400"
                    }
                  >
                    ({promo.status})
                  </span>
                </li>
              ))}
            </ul>
          </fieldset>
        </div>

        <aside className="space-y-3">
          <div className="rounded-lg border border-slate-200 bg-white p-4">
            <h2 className="text-sm font-semibold text-slate-900">
              Resumen de la venta
            </h2>

            <ul className="mt-3 space-y-1 text-xs text-slate-600">
              {items.map((item) => (
                <li key={item.productId} className="flex justify-between gap-2">
                  <span>
                    {item.quantity} × {item.name}
                  </span>
                  <span>{formatMoney(item.price * item.quantity)}</span>
                </li>
              ))}
            </ul>

            <dl className="mt-3 space-y-2 border-t border-slate-200 pt-3 text-sm">
              <div className="flex justify-between">
                <dt>Subtotal</dt>
                <dd data-testid="checkout-subtotal">
                  {formatMoney(totals.subtotal)}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt>IVA ({Math.round(TAX_RATE * 100)}%)</dt>
                <dd data-testid="checkout-tax">{formatMoney(totals.tax)}</dd>
              </div>
              {discount ? (
                <div className="flex justify-between text-emerald-700">
                  <dt>Descuento {discount.code}</dt>
                  <dd>-{formatMoney(totals.discountAmount)}</dd>
                </div>
              ) : null}
              <div className="flex justify-between border-t border-slate-200 pt-2 text-base font-semibold">
                <dt>Total</dt>
                <dd data-testid="checkout-total">{formatMoney(totals.total)}</dd>
              </div>
            </dl>
          </div>

          <div className="sticky bottom-0 -mx-4 overflow-hidden border-t border-slate-200 bg-white px-4 py-3 lg:mx-0 lg:rounded-lg lg:border">
            <div className="flex min-w-[340px] items-center justify-between gap-4">
              <div className="text-xs text-slate-500">
                Total a cobrar
                <div className="text-sm font-semibold text-slate-900">
                  {formatMoney(totals.total)}
                </div>
              </div>
              <button
                type="submit"
                data-testid="place-order-btn"
                className="shrink-0 whitespace-nowrap rounded-md bg-emerald-600 px-5 py-3 text-sm font-semibold text-white hover:bg-emerald-700"
              >
                Finalizar compra
              </button>
            </div>
          </div>
        </aside>
      </form>
    </section>
  );
}
