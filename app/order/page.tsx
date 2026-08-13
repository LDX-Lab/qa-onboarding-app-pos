"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { formatMoney, TAX_RATE } from "@/lib/pricing";
import { usePosStore } from "@/lib/store";
import { useMounted } from "@/lib/useMounted";

export default function OrderConfirmationPage() {
  const router = useRouter();
  const mounted = useMounted();

  const orders = usePosStore((state) => state.orders);
  const lastOrderId = usePosStore((state) => state.lastOrderId);
  const clearCart = usePosStore((state) => state.clearCart);

  const order = orders.find((o) => o.id === lastOrderId);

  if (!mounted) {
    return <p className="text-sm text-slate-500">Cargando orden…</p>;
  }

  if (!order) {
    return (
      <section>
        <h1 className="mb-3 text-2xl font-semibold text-slate-900">
          Sin orden reciente
        </h1>
        <Link
          href="/"
          className="text-sm font-medium text-brand-600 hover:underline"
        >
          Volver al catálogo
        </Link>
      </section>
    );
  }

  return (
    <section data-testid="order-confirmation">
      <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-4">
        <h1 className="text-xl font-semibold text-emerald-900">
          ¡Orden confirmada!
        </h1>
        <p className="mt-1 text-sm text-emerald-800">
          Número de orden:{" "}
          <strong data-testid="order-number" className="font-mono">
            {order.number}
          </strong>
        </p>
      </div>

      <div className="mt-4 rounded-lg border border-slate-200 bg-white p-4">
        <h2 className="text-sm font-semibold text-slate-900">Detalle</h2>

        <dl className="mt-2 grid grid-cols-1 gap-1 text-xs text-slate-600 sm:grid-cols-2">
          <div>
            <dt className="inline font-medium">Cliente: </dt>
            <dd className="inline">{order.customer.name}</dd>
          </div>
          <div>
            <dt className="inline font-medium">Correo: </dt>
            <dd className="inline">{order.customer.email}</dd>
          </div>
          <div>
            <dt className="inline font-medium">Teléfono: </dt>
            <dd className="inline">{order.customer.phone}</dd>
          </div>
          <div>
            <dt className="inline font-medium">Pago: </dt>
            <dd className="inline capitalize">{order.paymentMethod}</dd>
          </div>
        </dl>

        <ul className="mt-3 space-y-1 border-t border-slate-200 pt-3 text-sm">
          {order.items.map((item) => (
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
            <dd data-testid="order-subtotal">
              {formatMoney(order.totals.subtotal)}
            </dd>
          </div>
          <div className="flex justify-between">
            <dt>IVA ({Math.round(TAX_RATE * 100)}%)</dt>
            <dd data-testid="order-tax">{formatMoney(order.totals.tax)}</dd>
          </div>
          {order.discountCode ? (
            <div className="flex justify-between text-emerald-700">
              <dt>Descuento {order.discountCode}</dt>
              <dd>-{formatMoney(order.totals.discountAmount)}</dd>
            </div>
          ) : null}
          <div className="flex justify-between border-t border-slate-200 pt-2 text-base font-semibold">
            <dt>Total</dt>
            <dd data-testid="order-total">{formatMoney(order.totals.total)}</dd>
          </div>
        </dl>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => {
            clearCart();
            router.push("/");
          }}
          data-testid="new-sale-btn"
          className="rounded-md bg-brand-500 px-4 py-2 text-sm font-medium text-white hover:bg-brand-600"
        >
          Iniciar nueva venta
        </button>
        <Link
          href="/admin"
          className="rounded-md border border-slate-300 px-4 py-2 text-sm text-slate-600 hover:bg-slate-50"
        >
          Ver órdenes en admin
        </Link>
      </div>
    </section>
  );
}
