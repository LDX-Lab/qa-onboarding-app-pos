"use client";

import { usePosStore } from "@/lib/store";
import { useMounted } from "@/lib/useMounted";

export function NoticeBar() {
  const mounted = useMounted();
  const notice = usePosStore((state) => state.notice);
  const setNotice = usePosStore((state) => state.setNotice);

  if (!mounted || !notice) return null;

  return (
    <div
      role="status"
      className={`mb-4 flex items-start justify-between gap-3 rounded-md border px-3 py-2 text-sm ${
        notice.kind === "ok"
          ? "border-emerald-200 bg-emerald-50 text-emerald-800"
          : "border-rose-200 bg-rose-50 text-rose-800"
      }`}
    >
      <span>{notice.text}</span>
      <button
        type="button"
        onClick={() => setNotice(null)}
        className="text-xs uppercase tracking-wide opacity-70 hover:opacity-100"
      >
        cerrar
      </button>
    </div>
  );
}
