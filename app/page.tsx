"use client";

import { useMemo, useState } from "react";
import categoriesData from "@/data/categories.json";
import { NoticeBar } from "@/components/NoticeBar";
import { ProductImage } from "@/components/ProductImage";
import { formatMoney } from "@/lib/pricing";
import { usePosStore } from "@/lib/store";
import { useMounted } from "@/lib/useMounted";
import type { Category } from "@/lib/types";

const CATEGORIES = categoriesData as Category[];

export default function CatalogPage() {
  const mounted = useMounted();
  const products = usePosStore((state) => state.products);
  const addToCart = usePosStore((state) => state.addToCart);

  const [term, setTerm] = useState("");
  const [category, setCategory] = useState("todas");

  const visible = useMemo(() => {
    const needle = term.trim().toLowerCase();
    return products.filter((product) => {
      const matchesCategory =
        category === "todas" || product.category === category;
      const matchesTerm =
        needle.length === 0 || product.name.toLowerCase().includes(needle);
      return matchesCategory && matchesTerm;
    });
  }, [products, term, category]);

  return (
    <section>
      <NoticeBar />

      <div className="mb-5">
        <h1 className="text-2xl font-semibold text-slate-900">Catálogo</h1>
        <p className="text-sm text-slate-600">
          Seleccione productos para armar la venta.
        </p>
      </div>

      <div className="mb-5 flex flex-col gap-3">
        <input
          type="search"
          value={term}
          onChange={(event) => setTerm(event.target.value)}
          placeholder="Buscar por nombre…"
          data-testid="search-input"
          className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-brand-500"
        />

        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((item) => (
            <button
              key={item.slug}
              type="button"
              onClick={() => setCategory(item.slug)}
              className={`rounded-full border px-3 py-1 text-sm ${
                category === item.slug
                  ? "border-brand-500 bg-brand-50 font-medium text-brand-700"
                  : "border-slate-300 bg-white text-slate-600 hover:bg-slate-50"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {visible.length === 0 ? (
        <p
          data-testid="catalog-empty-message"
          className="rounded-md border border-slate-200 bg-white p-6 text-center text-sm text-slate-600"
        >
          No se encontraron productos para la búsqueda actual.
        </p>
      ) : (
        <div
          data-testid="product-grid"
          className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"
        >
          {visible.map((product) => {
            const soldOut = mounted && product.stock <= 0;

            return (
              <article
                key={product.id}
                data-testid={`product-card-${product.id}`}
                className="flex flex-col rounded-lg border border-slate-200 bg-white p-3 shadow-sm"
              >
                <ProductImage
                  glyph={product.glyph}
                  color={product.color}
                  name={product.name}
                />

                <h2
                  data-testid={`product-name-${product.id}`}
                  className="mt-3 text-sm font-semibold text-slate-900"
                >
                  {product.name}
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  {product.description}
                </p>

                <div className="mt-3 flex items-baseline justify-between">
                  <span
                    data-testid={`product-price-${product.id}`}
                    className="text-base font-semibold text-slate-900"
                  >
                    {formatMoney(product.price)}
                  </span>
                  <span
                    data-testid={`product-stock-${product.id}`}
                    className="text-xs text-slate-500"
                  >
                    Stock: {mounted ? product.stock : "—"}
                  </span>
                </div>

                <button
                  type="button"
                  disabled={soldOut}
                  onClick={() => {
                    void addToCart(product.id, 1);
                  }}
                  data-testid={`add-to-cart-btn-${product.id}`}
                  className="mt-3 rounded-md bg-brand-500 px-3 py-2 text-sm font-medium text-white hover:bg-brand-600 disabled:cursor-not-allowed disabled:bg-slate-300"
                >
                  {soldOut ? "Sin existencias" : "Agregar al carrito"}
                </button>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
