"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { NoticeBar } from "@/components/NoticeBar";
import { DEMO_PASSWORD, DEMO_USERS, usePosStore } from "@/lib/store";

export default function LoginPage() {
  const router = useRouter();
  const login = usePosStore((state) => state.login);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (login(email, password)) {
      router.push("/");
    }
  }

  return (
    <section className="mx-auto max-w-md">
      <NoticeBar />

      <h1 className="mb-1 text-2xl font-semibold text-slate-900">
        Ingreso de cajero
      </h1>
      <p className="mb-5 text-sm text-slate-600">
        Ambiente de demostración: la sesión solo se usa para identificar quién
        registra la venta.
      </p>

      <form
        onSubmit={handleSubmit}
        data-testid="login-form"
        className="space-y-3 rounded-lg border border-slate-200 bg-white p-4"
      >
        <label className="block">
          <span className="text-xs font-medium text-slate-600">
            Correo electrónico
          </span>
          <input
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
          />
        </label>

        <label className="block">
          <span className="text-xs font-medium text-slate-600">Contraseña</span>
          <input
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
          />
        </label>

        <button
          type="submit"
          data-testid="login-submit-btn"
          className="w-full rounded-md bg-brand-500 px-4 py-2 text-sm font-medium text-white hover:bg-brand-600"
        >
          Ingresar
        </button>
      </form>

      <div className="mt-4 rounded-lg border border-slate-200 bg-white p-4 text-xs text-slate-600">
        <p className="font-semibold text-slate-800">Usuarios de prueba</p>
        <ul className="mt-2 space-y-1">
          {DEMO_USERS.map((user) => (
            <li key={user.email}>
              <span className="font-mono">{user.email}</span> — {user.role}
            </li>
          ))}
        </ul>
        <p className="mt-2">
          Contraseña para todos:{" "}
          <span className="font-mono">{DEMO_PASSWORD}</span>
        </p>
      </div>
    </section>
  );
}
