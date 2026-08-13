"use client";

import { useState } from "react";
import { NoticeBar } from "@/components/NoticeBar";
import { formatMoney } from "@/lib/pricing";
import { usePosStore } from "@/lib/store";
import { useMounted } from "@/lib/useMounted";

export default function AdminPage() {
  const mounted = useMounted();
  const orders = usePosStore((state) => state.orders);
  const products = usePosStore((state) => state.products);
  const updateStock = usePosStore((state) => state.updateStock);
  const resetDemo = usePosStore((state) => state.resetDemo);

  const [drafts, setDrafts] = useState<Record<string, string>>({});

  if (!mounted) {
    return <p className="text-sm text-slate-500">Cargando panel…</p>;
  }

  return (
    <section className="space-y-8">
      <NoticeBar />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">
            Panel de administración
          </h1>
          <p className="text-sm text-slate-600">
            Órdenes registradas e inventario del punto de venta.
          </p>
        </div>
        <button
          type="button"
          onClick={resetDemo}
          data-testid="reset-demo-btn"
          className="rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-600 hover:bg-slate-50"
        >
          Reiniciar datos de la demo
        </button>
      </div>

      <div>
        <h2 className="mb-3 text-lg font-semibold text-slate-900">
          Órdenes ({orders.length})
        </h2>

        {orders.length === 0 ? (
          <p
            data-testid="admin-orders-empty"
            className="rounded-md border border-slate-200 bg-white p-4 text-sm text-slate-600"
          >
            Todavía no hay órdenes registradas.
          </p>
        ) : (
          <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
            <table className="w-full min-w-[640px] text-sm">
              <thead className="bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-3 py-2">Orden</th>
                  <th className="px-3 py-2">Fecha</th>
                  <th className="px-3 py-2">Cliente</th>
                  <th className="px-3 py-2">Pago</th>
                  <th className="px-3 py-2">Código</th>
                  <th className="px-3 py-2 text-right">Total</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => (
                  <tr key={order.id} className="border-t border-slate-100">
                    <td className="px-3 py-2 font-mono text-xs">
                      {order.number}
                    </td>
                    <td className="px-3 py-2 text-xs text-slate-500">
                      {new Date(order.createdAt).toLocaleString("es-CR")}
                    </td>
                    <td className="px-3 py-2">{order.customer.name}</td>
                    <td className="px-3 py-2 capitalize">
                      {order.paymentMethod}
                    </td>
                    <td className="px-3 py-2 text-xs">
                      {order.discountCode ?? "—"}
                    </td>
                    <td className="px-3 py-2 text-right font-semibold">
                      {formatMoney(order.totals.total)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div>
        <h2 className="mb-3 text-lg font-semibold text-slate-900">
          Inventario
        </h2>

        <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
          <table className="w-full min-w-[560px] text-sm">
            <thead className="bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-3 py-2">Producto</th>
                <th className="px-3 py-2">Categoría</th>
                <th className="px-3 py-2 text-right">Precio</th>
                <th className="px-3 py-2 text-right">Stock</th>
                <th className="px-3 py-2">Actualizar</th>
              </tr>
            </thead>
            <tbody>
              {products.map((product) => (
                <tr key={product.id} className="border-t border-slate-100">
                  <td className="px-3 py-2">{product.name}</td>
                  <td className="px-3 py-2 capitalize text-slate-500">
                    {product.category}
                  </td>
                  <td className="px-3 py-2 text-right">
                    {formatMoney(product.price)}
                  </td>
                  <td className="px-3 py-2 text-right font-semibold">
                    {product.stock}
                  </td>
                  <td className="px-3 py-2">
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        aria-label={`Nuevo stock de ${product.name}`}
                        value={drafts[product.id] ?? String(product.stock)}
                        onChange={(event) =>
                          setDrafts((prev) => ({
                            ...prev,
                            [product.id]: event.target.value,
                          }))
                        }
                        className="h-8 w-20 rounded border border-slate-300 px-2 text-sm"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          updateStock(
                            product.id,
                            Number(drafts[product.id] ?? product.stock)
                          )
                        }
                        className="rounded border border-brand-500 px-2 py-1 text-xs font-medium text-brand-700 hover:bg-brand-50"
                      >
                        Guardar
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
