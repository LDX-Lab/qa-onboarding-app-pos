import type { Metadata } from "next";
import "./globals.css";
import { Header } from "@/components/Header";

export const metadata: Metadata = {
  title: "LD POS — Demo QA",
  description:
    "Punto de venta de demostración para prácticas de análisis funcional y automatización.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es">
      <body>
        <Header />
        <main className="mx-auto max-w-5xl px-4 py-6">{children}</main>
        <footer className="mx-auto max-w-5xl px-4 pb-10 pt-4 text-xs text-slate-500">
          Ambiente de demostración. Ningún pago es real.
        </footer>
      </body>
    </html>
  );
}
