"use client";

import Link from "next/link";
import { NoticeBar } from "@/components/NoticeBar";
import { computeTotals, formatMoney, lineTotal, TAX_RATE } from "@/lib/pricing";
import { usePosStore } from "@/lib/store";
import { useMounted } from "@/lib/useMounted";

export default function CartPage() {
  const mounted = useMounted();
  const items = usePosStore((state) => state.items);
  const products = usePosStore((state) => state.products);
  const discount = usePosStore((state) => state.discount);
  const setQuantity = usePosStore((state) => state.setQuantity);
  const removeItem = usePosStore((state) => state.removeItem);
  const clearCart = usePosStore((state) => state.clearCart);

  const totals = computeTotals(items, discount);

  if (!mounted) {
    return <p className="text-sm text-slate-500">Cargando carrito…</p>;
  }

  return (
    <section data-testid="cart-page">
      <NoticeBar />

      <h1 className="mb-5 text-2xl font-semibold text-slate-900">Carrito</h1>

      {items.length === 0 ? (
        <div className="rounded-md border border-slate-200 bg-white p-6 text-center">
          <p data-testid="cart-empty-message" className="text-sm text-slate-600">
            El carrito está vacío.
          </p>
          <Link
            href="/"
            className="mt-3 inline-block text-sm font-medium text-brand-600 hover:underline"
          >
            Ir al catálogo
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          <ul className="space-y-3">
            {items.map((item) => {
              const product = products.find((p) => p.id === item.productId);

              return (
                <li
                  key={item.productId}
                  data-testid={`cart-item-${item.productId}`}
                  className="rounded-lg border border-slate-200 bg-white p-3"
                >
                  <div className="flex flex-wrap items-center gap-3">
                    <div className="min-w-40 flex-1">
                      <p className="text-sm font-semibold text-slate-900">
                        {item.name}
                      </p>
                      <p className="text-xs text-slate-500">
                        {formatMoney(item.price)} c/u · disponible:{" "}
                        {product ? product.stock : "n/d"}
                      </p>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        aria-label={`Disminuir ${item.name}`}
                        onClick={() =>
                          setQuantity(item.productId, item.quantity - 1)
                        }
                        className="h-8 w-8 rounded border border-slate-300 text-slate-600 hover:bg-slate-50"
                      >
                        −
                      </button>
                      <input
                        type="number"
                        min={1}
                        value={item.quantity}
                        aria-label={`Cantidad de ${item.name}`}
                        onChange={(event) =>
                          setQuantity(
                            item.productId,
                            Number(event.target.value)
                          )
                        }
                        className="h-8 w-16 rounded border border-slate-300 px-2 text-center text-sm"
                      />
                      <button
                        type="button"
                        aria-label={`Aumentar ${item.name}`}
                        onClick={() =>
                          setQuantity(item.productId, item.quantity + 1)
                        }
                        className="h-8 w-8 rounded border border-slate-300 text-slate-600 hover:bg-slate-50"
                      >
                        +
                      </button>
                    </div>

                    <span className="w-28 text-right text-sm font-semibold text-slate-900">
                      {formatMoney(lineTotal(item))}
                    </span>

                    <button
                      type="button"
                      onClick={() => removeItem(item.productId)}
                      data-testid={`remove-item-btn-${item.productId}`}
                      className="rounded border border-rose-200 px-2 py-1 text-xs text-rose-600 hover:bg-rose-50"
                    >
                      Quitar
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>

          <div className="rounded-lg border border-slate-200 bg-white p-4">
            <dl className="space-y-2 text-sm">
              <div className="flex justify-between">
                <dt>Subtotal</dt>
                <dd data-testid="cart-subtotal">
                  {formatMoney(totals.subtotal)}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt>IVA ({Math.round(TAX_RATE * 100)}%)</dt>
                <dd data-testid="cart-tax">{formatMoney(totals.tax)}</dd>
              </div>
              {discount ? (
                <div className="flex justify-between text-emerald-700">
                  <dt>Descuento ({discount.code})</dt>
                  <dd>-{formatMoney(totals.discountAmount)}</dd>
                </div>
              ) : null}
              <div className="flex justify-between border-t border-slate-200 pt-2 text-base font-semibold">
                <dt>Total</dt>
                <dd data-testid="cart-total">{formatMoney(totals.total)}</dd>
              </div>
            </dl>

            <div className="mt-4 flex flex-wrap gap-2">
              <Link
                href="/checkout"
                data-testid="checkout-btn"
                className="rounded-md bg-brand-500 px-4 py-2 text-sm font-medium text-white hover:bg-brand-600"
              >
                Continuar al pago
              </Link>
              <button
                type="button"
                onClick={clearCart}
                data-testid="clear-cart-btn"
                className="rounded-md border border-slate-300 px-4 py-2 text-sm text-slate-600 hover:bg-slate-50"
              >
                Vaciar carrito
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
